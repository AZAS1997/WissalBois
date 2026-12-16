from django.urls import path

from .views import AccountListView, JournalEntryListView

urlpatterns = [
    path('accounts/', AccountListView.as_view(), name='accounting-accounts'),
    path('journals/', JournalEntryListView.as_view(), name='accounting-journals'),
]
