# MR PLUMBARIUS - Sitio Web v2.0

Este proyecto es un sitio web estático, profesional y responsive para servicios de fontanería.

## 🚀 Instrucciones de Puesta en Marcha

### 1. Configurar el Formulario de Contacto (Backend Seguro)
Como no usaremos base de datos propia para seguridad y simplicidad, usaremos **Formspree**:
1. Ve a [Formspree.io](https://formspree.io) y regístrate (Plan gratuito es suficiente).
2. Crea un "New Form" y pon como email de destino `info@mrplumbarius.es`.
3. Te darán una URL tipo `https://formspree.io/f/mdgovjxr`.
4. Abre `index.html` y busca la línea del `<form>`.
5. Reemplaza `TU_CODIGO_FORMSPREE` por el código que te dieron.

*Criterio de aceptación A:* Al enviar el formulario, recibirás el correo en tu bandeja de entrada y Formspree manejará la seguridad antispam.

### 2. Configurar WhatsApp
1. Abre `index.html`.
2. Busca `WHATSAPP_NUMBER`.
3. Reemplázalo por tu número con el prefijo de país, sin espacios ni el signo más. Ejemplo: `34632849044`.

*Criterio de aceptación B:* Al pulsar el botón flotante verde, se abre la app de WhatsApp o WhatsApp Web con el chat iniciado.

### 3. Imágenes
Coloca tus imágenes originales en la carpeta `images/`. 
Si tus archivos se llaman distinto a los del código (ej: `fontaneria.jpg`), actualiza el atributo `src` en el `index.html`.

## ✅ Criterios de Calidad y Seguridad

- **Privacidad:** El sistema de cookies (`js/main.js`) no carga rastreadores hasta que el usuario pulsa "Aceptar". Es compatible con normativas básicas RGPD.
- **Seguridad:** El formulario no expone tu servidor a ataques SQL injection ya que se gestiona externamente vía API.
- **Responsive:** Probado (vía código CSS) para breakpoints:
  - 320px (Móvil pequeño)
  - 768px (Tablet - Menú cambia a hamburguesa)
  - 1024px (Laptop)
  - 1440px (Monitor Grande)

## 📦 Dependencias
- **FontAwesome (CDN):** Se carga desde internet para los iconos (teléfono, whatsapp, herramientas). No requiere instalación local.
- **Google Fonts:** Tipografías Roboto y Montserrat cargadas optimizadas.