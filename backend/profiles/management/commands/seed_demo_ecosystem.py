import os
from datetime import date, time, timedelta
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.core.management.base import BaseCommand
from django.utils import timezone

from bookings.models import Booking, BookingMessage, Payment, Review
from bookings.services import accept_booking, complete_booking, recalculate_nanny_rating, start_booking
from safety.services import confirm_checkout
from profiles.models import (
    Language,
    NannyAvailability,
    NannyQualification,
    ParentFavourite,
    Skill,
    create_role_profile_for_user,
)


NANNIES = (
    {
        "email": "demo.nanny@ubernanny.local",
        "first_name": "Tariro",
        "last_name": "Demo",
        "area": "Avondale, Harare",
        "birth_date": date(1995, 6, 15),
        "experience": 7,
        "rate": "8.00",
        "bio": "A warm, dependable caregiver experienced with toddlers, homework routines and first aid.",
        "qualification": "Paediatric First Aid",
    },
    {
        "email": "chipo.nanny@ubernanny.local",
        "first_name": "Chipo",
        "last_name": "Moyo",
        "area": "Borrowdale, Harare",
        "birth_date": date(1991, 4, 8),
        "experience": 10,
        "rate": "10.00",
        "bio": "Experienced newborn and toddler caregiver with a calm, structured approach.",
        "qualification": "Newborn Care Specialist",
    },
    {
        "email": "rutendo.nanny@ubernanny.local",
        "first_name": "Rutendo",
        "last_name": "Ncube",
        "area": "Mount Pleasant, Harare",
        "birth_date": date(1998, 9, 20),
        "experience": 5,
        "rate": "7.50",
        "bio": "Energetic caregiver who enjoys learning activities, reading and outdoor play.",
        "qualification": "Early Childhood Development",
    },
    {
        "email": "nyasha.nanny@ubernanny.local",
        "first_name": "Nyasha",
        "last_name": "Dube",
        "area": "Greendale, Harare",
        "birth_date": date(1988, 12, 2),
        "experience": 12,
        "rate": "12.00",
        "bio": "Long-term family caregiver experienced with school routines and multiple children.",
        "qualification": "Child Safeguarding",
    },
)

PARENTS = (
    ("tendai.parent@ubernanny.local", "Tendai", "M.", "18 Samora Machel Avenue"),
    ("rudo.parent@ubernanny.local", "Rudo", "K.", "42 Enterprise Road"),
    ("simba.parent@ubernanny.local", "Simba", "N.", "7 Lomagundi Road"),
)

REVIEW_TEXTS = (
    (5, "Kind, punctual and excellent with our child's routine."),
    (4, "Very dependable and communicated clearly throughout the booking."),
    (5, "A wonderful caregiver. The children immediately felt comfortable."),
)


class Command(BaseCommand):
    help = "Seed a richer idempotent demo marketplace with nannies, parents, reviews and a primary admin."

    def handle(self, *args, **options):
        call_command("seed_demo_marketplace", verbosity=0)
        user_model = get_user_model()
        skills = [Skill.objects.get_or_create(name=name)[0] for name in ("First Aid", "Toddler Care", "Homework Help")]
        languages = [Language.objects.get_or_create(name=name)[0] for name in ("English", "Shona")]

        nanny_profiles = []
        for index, data in enumerate(NANNIES):
            user, _ = user_model.objects.update_or_create(
                email=data["email"],
                defaults={
                    "first_name": data["first_name"],
                    "last_name": data["last_name"],
                    "phone_number": f"+2637700001{index:02d}",
                    "role": user_model.Role.NANNY,
                    "is_active": True,
                    "is_verified": True,
                },
            )
            user.set_password("DemoNanny123!")
            user.save(update_fields=["password", "updated_at"])
            create_role_profile_for_user(user)
            profile = user.nanny_profile
            profile.bio = data["bio"]
            profile.date_of_birth = data["birth_date"]
            profile.service_area = data["area"]
            profile.experience_years = data["experience"]
            profile.hourly_rate = Decimal(data["rate"])
            profile.availability_status = profile.AvailabilityStatus.AVAILABLE
            profile.save()
            profile.skills.set(skills)
            profile.languages.set(languages)
            for day in NannyAvailability.DayOfWeek.values:
                NannyAvailability.objects.update_or_create(
                    nanny=profile,
                    day_of_week=day,
                    defaults={"start_time": time(8), "end_time": time(18), "is_available": True},
                )
            NannyQualification.objects.update_or_create(
                nanny=profile,
                title=data["qualification"],
                defaults={
                    "issuer": "Uber Nanny Demo Training Centre",
                    "issued_on": date(2025, 1, 15),
                    "expires_on": date(2027, 1, 15),
                    "status": NannyQualification.Status.VERIFIED,
                    "rejection_notes": "",
                },
            )
            nanny_profiles.append(profile)

        parent_profiles = []
        for index, (email, first_name, last_name, address) in enumerate(PARENTS):
            user, _ = user_model.objects.update_or_create(
                email=email,
                defaults={
                    "first_name": first_name,
                    "last_name": last_name,
                    "phone_number": f"+2637710001{index:02d}",
                    "role": user_model.Role.PARENT,
                    "is_active": True,
                },
            )
            user.set_password("DemoParent123!")
            user.save(update_fields=["password", "updated_at"])
            create_role_profile_for_user(user)
            profile = user.parent_profile
            profile.address = address
            profile.emergency_contact_name = "Demo Emergency Contact"
            profile.emergency_contact_phone = "+263772000000"
            profile.save()
            parent_profiles.append(profile)

        admin, _ = user_model.objects.update_or_create(
            email="admin@ubernanny.local",
            defaults={
                "first_name": "Main",
                "last_name": "Admin",
                "role": user_model.Role.ADMIN,
                "is_active": True,
                "is_staff": True,
                "is_superuser": True,
            },
        )
        # Set DEMO_ADMIN_PASSWORD before seeding anything reachable from the internet.
        admin_password = os.environ.get("DEMO_ADMIN_PASSWORD")
        admin.set_password(admin_password or "UberAdmin123!")
        admin.save(update_fields=["password", "updated_at"])

        base_date = timezone.localdate() + timedelta(days=14)
        for index, (parent, nanny) in enumerate(zip(parent_profiles, nanny_profiles[1:])):
            booking, created = Booking.objects.get_or_create(
                parent=parent,
                nanny=nanny,
                booking_date=base_date + timedelta(days=index),
                start_time=time(9),
                end_time=time(13),
                defaults={
                    "hourly_rate": nanny.hourly_rate,
                    "estimated_hours": Decimal("4.00"),
                    "estimated_total": (nanny.hourly_rate * Decimal("4.00")).quantize(Decimal("0.01")),
                    "parent_notes": "Demo completed childcare booking.",
                },
            )
            if created or booking.status == Booking.Status.PENDING:
                booking = accept_booking(booking)
                booking = start_booking(booking, now=booking.scheduled_interval[0])
                booking = complete_booking(booking)
                confirm_checkout(booking)
            rating, comment = REVIEW_TEXTS[index]
            Review.objects.update_or_create(
                booking=booking,
                defaults={
                    "parent": parent,
                    "nanny": nanny,
                    "rating": rating,
                    "comment": comment,
                    "status": Review.Status.PUBLISHED,
                },
            )
            recalculate_nanny_rating(nanny)
            ParentFavourite.objects.get_or_create(parent=parent, nanny=nanny)
            commission = (booking.estimated_total * Decimal("0.15")).quantize(Decimal("0.01"))
            payment_status = Payment.Status.REFUNDED if index == 2 else Payment.Status.SUCCEEDED
            payout_status = (
                Payment.PayoutStatus.NOT_APPLICABLE
                if index == 2
                else Payment.PayoutStatus.PAID if index == 1 else Payment.PayoutStatus.PENDING
            )
            Payment.objects.update_or_create(
                booking=booking,
                defaults={
                    "amount": booking.estimated_total,
                    "method": Payment.Method.CARD,
                    "status": payment_status,
                    "provider_reference": f"SIM-DEMO-{booking.id:04d}",
                    "payment_label": "Dummy Visa",
                    "last_four": "4242",
                    "commission_amount": commission,
                    "nanny_net_amount": booking.estimated_total - commission,
                    "payout_status": payout_status,
                    "paid_at": timezone.now(),
                    "refunded_at": timezone.now() if payment_status == Payment.Status.REFUNDED else None,
                    "payout_paid_at": timezone.now() if payout_status == Payment.PayoutStatus.PAID else None,
                },
            )
            BookingMessage.objects.get_or_create(
                booking=booking,
                sender=parent.user,
                body="Hi, thank you again for the completed booking.",
            )
            BookingMessage.objects.get_or_create(
                booking=booking,
                sender=nanny.user,
                body="You are welcome! It was lovely caring for your family.",
            )

        self.stdout.write(self.style.SUCCESS(f"Demo ecosystem ready: {len(nanny_profiles)} nannies, {len(parent_profiles)} parents."))
        shown = "the password in DEMO_ADMIN_PASSWORD" if admin_password else "UberAdmin123!"
        self.stdout.write(self.style.SUCCESS(f"Primary admin: admin@ubernanny.local / {shown}"))
        self.stdout.write(self.style.SUCCESS("Demo parents use DemoParent123!; demo nannies use DemoNanny123!"))
