from datetime import timedelta
from django.db.models import Q
from django.utils import timezone


class BaseFilterUtils:

    @staticmethod
    def get_filters(filtering) -> Q:
        filters = Q()

        if filtering is None:
            return filters

        if getattr(filtering, 'time_range', None):
            from food_dto.enums import TimeRange
            now = timezone.now()
            tr  = filtering.time_range

            if tr == TimeRange.TODAY:
                start = now.replace(hour=0, minute=0, second=0, microsecond=0)
                filters &= Q(created_at__gte=start)

            elif tr == TimeRange.THIS_WEEK:
                start = now - timedelta(days=now.weekday())
                filters &= Q(created_at__gte=start)

            elif tr == TimeRange.THIS_MONTH:
                start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
                filters &= Q(created_at__gte=start)

            elif tr == TimeRange.THIS_YEAR:
                start = now.replace(month=1, day=1, hour=0, minute=0, second=0, microsecond=0)
                filters &= Q(created_at__gte=start)

        time_from = getattr(filtering, 'time_from', None)
        time_to   = getattr(filtering, 'time_to',   None)
        if time_from is not None and time_to is not None:
            filters &= Q(created_at__range=(time_from, time_to))

        if getattr(filtering, 'is_active', None) is not None:
            filters &= Q(is_active=filtering.is_active)

        if getattr(filtering, 'unique_id', None):
            filters &= Q(unique_id=filtering.unique_id)

        return filters
