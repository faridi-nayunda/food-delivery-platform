import os
import uuid
import logging
from datetime import datetime
from django.conf import settings

logger = logging.getLogger(__name__)

ALLOWED_IMAGE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'webp']
ALLOWED_VIDEO_EXTENSIONS = ['mp4', 'mov', 'avi']
ALLOWED_DOCUMENT_EXTENSIONS = ['pdf', 'doc', 'docx']


class UploadFile:

    @staticmethod
    def validate_extension(file, allowed_extensions: list[str]) -> bool:
        ext = file.name.split('.')[-1].lower()
        return ext in allowed_extensions

    @staticmethod
    def validate_file_size(file, max_mb: int = 15) -> bool:
        return file.size <= max_mb * 1024 * 1024

    @staticmethod
    def save_uploaded_file(file, parent_folder: str = 'images') -> str:
        """
        Saves file to settings.MEDIA_ROOT/<parent_folder>/YYYY-MM-DD/<uuid>.<ext>
        Returns the relative URL path starting with settings.MEDIA_URL
        """
        ext = file.name.split('.')[-1].lower()
        new_name = f"{uuid.uuid4().hex}.{ext}"
        
        date_folder = datetime.now().strftime('%Y-%m-%d')
        save_path = os.path.join(settings.MEDIA_ROOT, parent_folder, date_folder)
        os.makedirs(save_path, exist_ok=True)
        
        full_path = os.path.join(save_path, new_name)
        with open(full_path, 'wb+') as destination:
            for chunk in file.chunks():
                destination.write(chunk)
                
        relative_url = f"{settings.MEDIA_URL}{parent_folder}/{date_folder}/{new_name}"
        return relative_url
