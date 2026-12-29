from django.contrib.auth.decorators import login_required
from django.http import FileResponse, Http404
from django.shortcuts import render

from .models import Gallery, MediaItem


def visible_galleries(user):
    # Superuser sehen alle Galerien, alle anderen nur die ihrer Gruppen
    if user.is_superuser:
        return Gallery.objects.all()
    return Gallery.objects.filter(allowed_groups__in=user.groups.all()).distinct()


@login_required
def gallery_list_view(request):
    context = {
        'galleries': visible_galleries(request.user)
    }
    return render(request, 'index.html', context)


@login_required
def media_view(request, path):
    # Datei nur ausliefern, wenn der User die zugehörige Galerie sehen darf
    item = MediaItem.objects.filter(
        file=path, gallery__in=visible_galleries(request.user)
    ).first()
    if item is None:
        raise Http404
    try:
        return FileResponse(item.file.open('rb'))
    except FileNotFoundError:
        raise Http404
