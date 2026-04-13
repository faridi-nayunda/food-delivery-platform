import os
import uuid
import datetime
import base64

from django.conf import settings


ALLOWED_IMAGE_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.webp', '.gif'}
ALLOWED_VIDEO_EXTENSIONS = {'.mp4', '.mov', '.avi', '.mkv', '.webm'}
ALLOWED_DOCUMENT_EXTENSIONS = {'.pdf', '.doc', '.docx', '.xls', '.xlsx'}

MAX_FILE_SIZE_MB = 15


class UploadFile:

    @staticmethod
    def _make_folder(parent_folder: str) -> tuple[str, str]:
        """Create dated sub-folder and return (absolute_path, relative_folder)."""
        dated = datetime.datetime.now().strftime('%Y-%m-%d')
        relative_folder = f'{parent_folder}/{dated}'
        absolute_folder = os.path.join(str(settings.MEDIA_ROOT), relative_folder)
        os.makedirs(absolute_folder, exist_ok=True)
        return absolute_folder, relative_folder

    @staticmethod
    def save_uploaded_file(file, parent_folder: str = 'uploads') -> str:
        """
        Save a Django InMemoryUploadedFile / TemporaryUploadedFile.

        Returns the relative URL path e.g. /care_media/images/2026-04-13/uuid.jpg
        """
        original_name = getattr(file, 'name', 'file')
        _, ext = os.path.splitext(original_name)
        ext = ext.lower()

        absolute_folder, relative_folder = UploadFile._make_folder(parent_folder)

        filename = f'{uuid.uuid4()}{ext}'
        absolute_path = os.path.join(absolute_folder, filename)

        with open(absolute_path, 'wb+') as dest:
            for chunk in file.chunks():
                dest.write(chunk)

        os.chmod(absolute_path, 0o644)
        return f'/{settings.MEDIA_URL.strip("/")}/{relative_folder}/{filename}'

    @staticmethod
    def base64_handler(base64_string: str, file_extension: str, parent_folder: str = 'uploads') -> str:
        """
        Save a base64-encoded file.

        Returns the relative URL path.
        """
        _bytes = base64.b64decode(base64_string, validate=True)
        absolute_folder, relative_folder = UploadFile._make_folder(parent_folder)

        filename = f'{uuid.uuid4()}{file_extension}'
        absolute_path = os.path.join(absolute_folder, filename)

        with open(absolute_path, 'wb') as f:
            f.write(_bytes)

        os.chmod(absolute_path, 0o644)
        return f'/{settings.MEDIA_URL.strip("/")}/{relative_folder}/{filename}'

    @staticmethod
    def validate_file_size(file) -> bool:
        """Return True if file is within MAX_FILE_SIZE_MB."""
        size_mb = file.size / (1024 * 1024)
        return size_mb <= MAX_FILE_SIZE_MB

    @staticmethod
    def validate_extension(file, allowed: set) -> bool:
        _, ext = os.path.splitext(getattr(file, 'name', ''))
        return ext.lower() in allowed
