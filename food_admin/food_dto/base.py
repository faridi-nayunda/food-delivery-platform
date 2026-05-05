import enum


class BaseChoiceEnum(enum.Enum):

    @classmethod
    def choices(cls):
        """For Django model field choices."""
        return [(item.value, item.name) for item in cls]

    @classmethod
    def dict(cls):
        """For UI dropdowns / metadata."""
        return [{'value': item.value, 'name': item.name} for item in cls]
