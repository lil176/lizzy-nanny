import os
from datetime import date, time
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

from profiles.models import Language, NannyAvailability, NannyQualification, Skill, create_role_profile_for_user


class Command(BaseCommand):
    help = "Create or update one clearly labeled verified development-demo nanny."

    def handle(self, *args, **options):
        user_model = get_user_model()
        user, created = user_model.objects.update_or_create(
            email="demo.nanny@ubernanny.local",
            defaults={
                "first_name": "Tariro",
                "last_name": "Demo",
                "phone_number": "+263770000001",
                "role": user_model.Role.NANNY,
                "is_active": True,
                "is_verified": True,
            },
        )
        if created or not user.has_usable_password():
            user.set_password("DemoNanny123!")
            user.save(update_fields=["password", "updated_at"])

        create_role_profile_for_user(user)
        profile = user.nanny_profile
        profile.bio = "Development demo profile: a warm, dependable caregiver experienced with toddlers, homework routines and first aid."
        profile.date_of_birth = date(1995, 6, 15)
        profile.service_area = "Avondale, Harare"
        profile.experience_years = 7
        profile.hourly_rate = Decimal("8.00")
        profile.availability_status = profile.AvailabilityStatus.AVAILABLE
        profile.save()

        skills = [Skill.objects.get_or_create(name=name)[0] for name in ("First Aid", "Toddler Care", "Homework Help")]
        languages = [Language.objects.get_or_create(name=name)[0] for name in ("English", "Shona")]
        profile.skills.set(skills)
        profile.languages.set(languages)
        NannyQualification.objects.update_or_create(
            nanny=profile,
            title="Paediatric First Aid",
            defaults={
                "issuer": "Demo Training Centre",
                "issued_on": date(2025, 3, 10),
                "expires_on": date(2027, 3, 10),
                "status": NannyQualification.Status.VERIFIED,
            },
        )

        for day in ("monday", "tuesday", "wednesday", "thursday", "friday"):
            NannyAvailability.objects.update_or_create(
                nanny=profile,
                day_of_week=day,
                defaults={"start_time": time(8), "end_time": time(18), "is_available": True},
            )

        reviewer, reviewer_created = user_model.objects.update_or_create(
            email="demo.reviewer@ubernanny.local",
            defaults={
                "first_name": "Review",
                "last_name": "Demo",
                "role": user_model.Role.ADMIN,
                "is_active": True,
                "is_staff": True,
            },
        )
        # The reviewer is staff, so it takes the private admin password when one is set.
        admin_password = os.environ.get("DEMO_ADMIN_PASSWORD")
        if admin_password or reviewer_created or not reviewer.has_usable_password():
            reviewer.set_password(admin_password or "DemoReviewer123!")
            reviewer.save(update_fields=["password", "updated_at"])

        self.stdout.write(self.style.SUCCESS(f"Demo nanny ready: {user.email} (profile {profile.id})"))
        self.stdout.write(self.style.SUCCESS(f"Demo reviewer ready: {reviewer.email}"))
