from django.contrib import admin

from .models import CareRequest, Offer

# Nanny positions are deliberately not browsable here.
admin.site.register(CareRequest)
admin.site.register(Offer)
