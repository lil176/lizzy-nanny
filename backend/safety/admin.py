from django.contrib import admin

from .models import Block, Report, SOSAlert

# Arrival PINs are deliberately not browsable here.
admin.site.register(SOSAlert)
admin.site.register(Report)
admin.site.register(Block)
