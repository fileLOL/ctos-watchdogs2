# CTOS Barcelona - Watch Dogs 2 inspired

PWA instalable. Interfaz original inspirada en la estética tecnológica de Watch Dogs 2; no es software oficial de Ubisoft ni accede a sistemas ajenos.

## Funciones
- Reloj, fecha, estado de conexión y batería (si el navegador expone Battery Status API).
- Geolocalización con permiso explícito y meteorología actual de Open-Meteo.
- Mapa de OpenStreetMap.
- Accesos rápidos a marcador, SMS, correo y selector de contactos cuando el navegador lo soporta.
- **App Launcher configurable (extenso)**: catàleg integrat amb +150 apps/accés (cerca + categories), plantilles per perfil (Personal, Professional, Creador, Viatger, Utilitats, Gamer, Estudiant, Catalunya/BCN), editor complet (afegir/editar/esborrar/duplicar/reordenar), color d'icona, import/export JSON. Configuració guardada en localStorage.
- Escáner QR/códigos de barras con cámara (requiere HTTPS y permisos; BarcodeDetector depende del navegador).
- Registro local de eventos, alias y ciudad guardados en el dispositivo.
- PWA con caché básica para abrir la interfaz sin conexión.

## App Launcher (nota)
- Pot obrir apps via: `https://` (web), esquemes d'app (`whatsapp://`, `spotify:`, `geo:`, `tg://`...), `tel:`, `sms:`, `mailto:`, funcions internes, i `intent://` Android (amb `package` i `fallback`).
- L'editor permet configurar manualment qualsevol app: esquema, intent, paquet Android i URL de fallback.
- Limitació real de plataforma: una PWA/web **no pot enumerar les apps instal·lades** ni obrir apps que no exposin un esquema/intent públic. Amb esquemes/intent configurats manualment sí es pot obrir qualsevol app compatible del dispositiu.

## Instalar en Android
1. Publica la carpeta en un hosting HTTPS (GitHub Pages, Netlify o Vercel).
2. Abre la URL en Chrome Android.
3. Menú > **Instalar aplicación** o **Añadir a pantalla de inicio**.
4. Acepta los permisos de cámara/ubicación cuando uses esos módulos.

También puedes ejecutar localmente con un servidor estático, por ejemplo 
px serve .; no abras index.html como ile:// si quieres PWA, cámara o GPS.

## Límites reales de Android
Una PWA no puede leer en segundo plano registros de llamadas, SMS, notificaciones ni todos los contactos. Android restringe esos datos a apps con permisos y roles del sistema. Los accesos rápidos abren las apps o selectores oficiales cuando el navegador lo permite. No incluye hacking, interceptación de comunicaciones, vigilancia ni acceso a redes ajenas.

## Datos y privacidad
El alias/ciudad y la configuración del launcher se guardan en localStorage del navegador. La ubicación solo se solicita al pulsar el botón y se usa para consultar Open-Meteo. El mapa se carga desde OpenStreetMap. No hay servidor propio, cuenta ni analítica.
