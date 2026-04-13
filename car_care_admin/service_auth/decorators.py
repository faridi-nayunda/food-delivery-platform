import functools
from graphql import GraphQLError
from strawberry.types import Info
from care_dto.shared_dto import ResponseObjects


def _extract_info(args, kwargs) -> Info | None:
    info = kwargs.get('info')
    if isinstance(info, Info):
        return info
    for arg in args:
        if isinstance(arg, Info):
            return arg
    return None


def login_required(permissions: list[str] | None = None):
    """
    Decorator that checks authentication and optionally checks for specific permissions.

    Usage:
        @login_required()                          # just auth check
        @login_required(['can_manage_users'])      # auth + permission check
    """
    def decorator(resolver):
        @functools.wraps(resolver)
        def wrapper(*args, **kwargs):
            info = _extract_info(args, kwargs)

            if info is None:
                raise GraphQLError('Internal error: GraphQL info not found')

            auth = getattr(info.context, 'auth', None)

            if not auth:
                return info.return_type(
                    response=ResponseObjects.get_response(0),
                    data=None,
                )

            if permissions:
                # Super-admins bypass permission checks
                if not auth.is_super_admin:
                    has_any = any(p in auth.permissions for p in permissions)
                    if not has_any:
                        return info.return_type(
                            response=ResponseObjects.get_response(0),
                            data=None,
                        )

            return resolver(*args, **kwargs)

        return wrapper
    return decorator


def authenticated_required():
    """Decorator that only checks if the user is authenticated."""
    def decorator(resolver):
        @functools.wraps(resolver)
        def wrapper(*args, **kwargs):
            info = _extract_info(args, kwargs)
            if info is None:
                raise GraphQLError('Internal error: GraphQL info not found')

            auth = getattr(info.context, 'auth', None)
            if not auth:
                return info.return_type(
                    response=ResponseObjects.get_response(0),
                    data=None,
                )

            return resolver(*args, **kwargs)
        return wrapper
    return decorator
