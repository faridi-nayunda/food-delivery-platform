import logging
import traceback
from typing import Any, Callable, Optional, Type, TypeVar

from django.core.paginator import Paginator
from django.db.models import Q, QuerySet, Model, CharField, TextField, ForeignKey, OneToOneField

from care_dto.shared_dto import ResponseObjects, ListResponse, PageObject

logger = logging.getLogger(__name__)
T = TypeVar('T', bound=Model)


def apply_search_filter(queryset: QuerySet, search_term: str, include_related: bool = False, depth: int = 1) -> QuerySet:
    model = queryset.model

    def collect_fields(m, path='', current_depth=0):
        if current_depth > depth:
            return []
        result = []
        for field in m._meta.get_fields():
            if isinstance(field, (CharField, TextField)):
                result.append(f'{path}{field.name}')
            elif include_related and isinstance(field, (ForeignKey, OneToOneField)):
                result.extend(collect_fields(field.related_model, f'{path}{field.name}__', current_depth + 1))
        return result

    search_fields = collect_fields(model)
    query = Q()
    for field in search_fields:
        query |= Q(**{f'{field}__icontains': search_term})

    return queryset.filter(query)


def get_paginated_data(
    model: Type[T],
    filters: Q,
    builder_function: Callable[[str], Any],
    filtering,
    lookup: str = 'unique_id',
    include_related: bool = False,
    search_depth: int = 1,
    custom_queryset: Optional[QuerySet] = None,
) -> ListResponse:
    """
    Paginate a queryset and build a ListResponse.

    Args:
        model:             Django model to query.
        filters:           Q filters already composed by the caller.
        builder_function:  Callable(unique_id) -> DTO object.
        filtering:         The strawberry input object (BaseFilteringInput subclass).
        lookup:            Field used to feed the builder (default: 'unique_id').
        include_related:   Whether to include related model fields in search.
        search_depth:      Depth for related search expansion.
        custom_queryset:   Optional pre-filtered queryset (overrides model + filters).
    """
    page_number  = max(1, int(getattr(filtering, 'page_number', 1)))
    items_per_page = int(getattr(filtering, 'page_size', 50))
    search_term  = getattr(filtering, 'search_term', None)

    queryset = (custom_queryset or model.objects.filter(filters).distinct()).only(lookup)

    if search_term:
        try:
            queryset = apply_search_filter(queryset, search_term, include_related, search_depth)
        except Exception:
            traceback.print_exc()
            return ListResponse(response=ResponseObjects.get_response(3), data=None)

    try:
        paginator = Paginator(queryset, items_per_page)
        page_number = min(page_number, paginator.num_pages) if paginator.num_pages else 1
        page_obj    = paginator.page(page_number)

        data = [builder_function(str(getattr(obj, lookup))) for obj in page_obj]

        page, _ = PageObject.get_page(paginator, page_number, paginator.count)

        return ListResponse(response=ResponseObjects.get_response(1), page=page, data=data)

    except Exception as e:
        traceback.print_exc()
        logger.error(f'get_paginated_data error for {model.__name__}: {e}')
        return ListResponse(response=ResponseObjects.get_response(3), data=None)
