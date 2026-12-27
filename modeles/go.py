import sys,os
from sdf import *
import perso
perso.tout()
if os.path.exists('karts.py'):
    import karts; karts.tout()
pack('../sfx/models'+('-m' if FT<1 else '')+'.bin')
