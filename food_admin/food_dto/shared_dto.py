import json
import strawberry
from typing import Generic, List, Optional, Tuple, TypeVar, Union

T = TypeVar('T')


@strawberry.type
class ResponseObjects:
    id: str
    status: Optional[bool] = None
    code: Optional[int] = None
    message: Optional[str] = None

    @classmethod
    def _read_code_file(cls, code_id: int) -> dict:
        import os
        from django.conf import settings
        path = os.path.join(settings.BASE_DIR, 'food_assets', 'responses.json')
        with open(path, 'r') as f:
            response_codes = json.load(f)
        return next(c for c in response_codes if c['id'] == code_id)

    @classmethod
    def get_response(
        cls,
        id: Union[int, str],
        message: Optional[str] = None,
    ) -> 'ResponseObjects':
        i_d = int(id) if isinstance(id, str) else id
        code = cls._read_code_file(i_d)
        return cls(
            id=str(code['id']),
            status=code['status'],
            code=code['code'],
            message=message if message else code['message'],
        )


@strawberry.type
class PageObject:
    number: int
    has_next_page: bool
    has_previous_page: bool
    current_page_number: int
    next_page_number: int
    previous_page_number: int
    number_of_pages: int
    total_elements: int
    pages_number_array: List[int]

    @classmethod
    def get_page(
        cls,
        page_datas,
        page_number: int,
        total_items: int,
    ) -> Tuple['PageObject', object]:
        page_object = page_datas.page(page_number)
        previous_page_number = (
            page_object.previous_page_number() if page_object.has_previous() else 0
        )
        try:
            next_page_number = page_object.next_page_number()
        except Exception:
            next_page_number = page_object.number

        return (
            cls(
                number=page_object.number,
                has_next_page=page_object.has_next(),
                has_previous_page=page_object.has_previous(),
                current_page_number=page_number,
                next_page_number=next_page_number,
                previous_page_number=previous_page_number,
                number_of_pages=page_datas.num_pages,
                total_elements=total_items,
                pages_number_array=list(range(1, page_datas.num_pages + 1)),
            ),
            page_object,
        )


@strawberry.type
class SingleResponse(Generic[T]):
    response: ResponseObjects
    data: Optional[T] = None


@strawberry.type
class ListResponse(Generic[T]):
    response: ResponseObjects
    page: Optional[PageObject] = None
    data: Optional[List[T]] = None
