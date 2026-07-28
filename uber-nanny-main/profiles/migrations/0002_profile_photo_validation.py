import django.core.validators
from django.db import migrations, models

import profiles.models


class Migration(migrations.Migration):
    dependencies = [
        ("profiles", "0001_initial"),
    ]

    operations = [
        migrations.AlterField(
            model_name="nannyprofile",
            name="profile_photo",
            field=models.FileField(
                blank=True,
                null=True,
                upload_to="profiles/nannies/",
                validators=[
                    django.core.validators.FileExtensionValidator(allowed_extensions=["jpg", "jpeg", "png", "webp"]),
                    profiles.models.validate_profile_image,
                ],
            ),
        ),
        migrations.AlterField(
            model_name="parentprofile",
            name="profile_photo",
            field=models.FileField(
                blank=True,
                null=True,
                upload_to="profiles/parents/",
                validators=[
                    django.core.validators.FileExtensionValidator(allowed_extensions=["jpg", "jpeg", "png", "webp"]),
                    profiles.models.validate_profile_image,
                ],
            ),
        ),
    ]
