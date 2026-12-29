# tx-photo-galery
Dynamic photo gallery script for the Technix Team Photos

## Lokal starten

```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cd photogallery
```

`photogallery/photogallery/local_settings.py` anlegen (wird nicht committet):

```python
SECRET_KEY = 'ein-langer-zufaelliger-wert'
DEBUG = True
```

```bash
python manage.py migrate
python manage.py runserver
```

Auf dem Server stattdessen die Umgebungsvariable `DJANGO_SECRET_KEY` setzen. `DEBUG` ist ohne `local_settings.py` aus.
