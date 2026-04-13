from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST

from care_utils.UserUtils import UserUtils
from care_utils.FileUtils import (
    UploadFile,
    ALLOWED_IMAGE_EXTENSIONS,
    ALLOWED_VIDEO_EXTENSIONS,
    ALLOWED_DOCUMENT_EXTENSIONS,
)

# folder -> allowed extensions
FOLDER_MAP = {
    'images':    ('images',    ALLOWED_IMAGE_EXTENSIONS),
    'videos':    ('videos',    ALLOWED_VIDEO_EXTENSIONS),
    'documents': ('documents', ALLOWED_DOCUMENT_EXTENSIONS),
}


def _get_auth_user(request):
    auth = request.headers.get('Authorization', '')
    if not auth.startswith('Bearer '):
        return None
    token = auth.replace('Bearer ', '').strip()
    user, _ = UserUtils.get_user_from_token(token)
    return user


@csrf_exempt
@require_POST
def upload_file(request, folder: str = 'images'):
    """
    POST /api/upload/<folder>/
    folder: images | videos | documents

    Form-data:
        file  - the file to upload

    Returns:
        { "path": "/care_media/images/2026-04-13/<uuid>.jpg" }
    """
    user = _get_auth_user(request)
    if not user:
        return JsonResponse({'error': 'Unauthorized'}, status=401)

    if folder not in FOLDER_MAP:
        return JsonResponse(
            {'error': f'Invalid folder. Choose from: {", ".join(FOLDER_MAP)}'},
            status=400,
        )

    file = request.FILES.get('file')
    if not file:
        return JsonResponse({'error': 'No file provided. Use key "file".'}, status=400)

    parent_folder, allowed_extensions = FOLDER_MAP[folder]

    if not UploadFile.validate_extension(file, allowed_extensions):
        return JsonResponse(
            {'error': f'File type not allowed. Allowed: {", ".join(allowed_extensions)}'},
            status=400,
        )

    if not UploadFile.validate_file_size(file):
        return JsonResponse({'error': 'File exceeds 15 MB limit.'}, status=400)

    try:
        path = UploadFile.save_uploaded_file(file, parent_folder)
        return JsonResponse({'path': path}, status=200)
    except Exception as e:
        return JsonResponse({'error': 'Upload failed.', 'detail': str(e)}, status=500)
