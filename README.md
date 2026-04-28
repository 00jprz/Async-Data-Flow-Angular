# Async Data Flow - Angular Frontend

**FrontAsync** es una aplicación Angular moderna para la gestión y monitoreo de flujos de datos asincrónico mediante comunicación en tiempo real con WebSockets y Server-Sent Events (SSE).

## 📋 Descripción del Proyecto

Esta aplicación proporciona una interfaz completa para:
- **Monitoreo de Logs**: Visualización y captura de logs del sistema en tiempo real
- **Gestión de Requests**: Visualización del estado y historial de solicitudes asincrónicas
- **Configuración**: Personalización de servidor, canal y otros parámetros
- **Comunicación en Tiempo Real**: Conexión bidireccional con el servidor backend mediante WebSockets/SSE

### Tecnologías Principales

- **Angular 20.3.16**: Framework principal
- **Angular Material**: Componentes UI modernos
- **RxJS 7.8.2**: Manejo reactivo de datos
- **WebSockets**: Comunicación bidireccional en tiempo real
- **Server-Sent Events (SSE)**: Streaming de eventos desde el servidor
- **Express.js**: Mock server para desarrollo local

## 🚀 Inicio Rápido

### Requisitos Previos

- Node.js 18+ 
- npm o yarn
- Angular CLI 20.3.15+

### Instalación

```bash
# Clonar el repositorio
git clone <repository-url>
cd Async-Data-Flow-Angular

# Instalar dependencias
npm install
```

### Desarrollo Local

```bash
# Iniciar servidor de desarrollo
npm start
# o
ng serve

# La aplicación estará disponible en: http://localhost:4200
```

### Mock Server

Para desarrollo sin un backend real:

```bash
# Terminal 1: Iniciar el servidor de desarrollo Angular
npm start

# Terminal 2: Iniciar el mock server
npm run mock-server
```

El mock server simula las respuestas del backend para desarrollo y testing.

## 📁 Estructura del Proyecto

```
src/
├── app/
│   ├── components/
│   │   ├── logs/              # Componente de visualización de logs
│   │   ├── requests/          # Componente de gestión de requests
│   │   └── settings/          # Componente de configuración
│   ├── services/
│   │   ├── async-client.service.ts       # Cliente asincrónico (WebSocket/SSE)
│   │   ├── business.service.ts           # Lógica de negocio
│   │   ├── log-capture.service.ts        # Captura de logs
│   │   └── settings.service.ts           # Gestión de configuración
│   ├── models/
│   │   ├── log.interface.ts              # Interfaz de Log
│   │   ├── message.interface.ts          # Interfaz de Mensaje
│   │   └── settings.interface.ts         # Interfaz de Configuración
│   ├── environments/
│   │   ├── environment.ts                # Variables de entorno (desarrollo)
│   │   └── environment.prod.ts           # Variables de entorno (producción)
│   ├── app.component.ts                  # Componente raíz
│   ├── app.routes.ts                     # Rutas de la aplicación
│   └── app.config.ts                     # Configuración de la app
├── assets/                               # Recursos estáticos
└── styles.css                            # Estilos globales
```

## 🔧 Servicios Principales

### AsyncClientService
Gestiona la comunicación en tiempo real con el servidor mediante WebSocket y SSE.

**Métodos principales:**
- `getCredentials(user_ref: string)`: Obtiene credenciales de canal
- `connected(): boolean`: Verifica estado de conexión
- `eventRecived$`: Observable para recibir eventos del servidor

### SettingsService
Gestiona la configuración de la aplicación (servidor, canal, etc.)

**Métodos:**
- `load()`: Carga configuración guardada
- `save(settings)`: Guarda nueva configuración

### LogCaptureService
Captura y gestiona logs de la aplicación

### BusinessService
Contiene la lógica de negocio y procesos principales

## 🎨 Componentes

### LogsComponent
Visualiza los logs del sistema en tiempo real
- Tabla con historial de logs
- Filtros y búsqueda
- Actualización automática de eventos

### RequestsComponent
Muestra el estado de las solicitudes asincrónicas
- Historial de requests
- Estado y resultados
- Información detallada por request

### SettingsComponent
Permite configurar los parámetros de conexión
- Selección de servidor
- Configuración de canal
- Parámetros de conexión

## 🔨 Comandos Disponibles

```bash
# Desarrollo
npm start                 # Inicia servidor de desarrollo
npm run mock-server      # Inicia mock server

# Build
npm run build            # Build para producción
npm run watch            # Build con hot-reload

# Testing
npm test                 # Ejecuta tests unitarios con Karma
npm test -- --watch     # Tests en modo watch

# Angular CLI
ng generate component <nombre>   # Genera nuevo componente
ng generate service <nombre>     # Genera nuevo servicio
ng help                          # Obtiene ayuda de Angular CLI
```

## 📊 Configuración de Servidor

La aplicación soporta múltiples servidores configurables en `src/app/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  servers: {
    local: {
      api_business: 'http://localhost:3000',
      ws_url: 'ws://localhost:8080'
    },
    // Agregar más servidores según sea necesario
  }
};
```

## 🧪 Testing

Ejecutar pruebas unitarias:

```bash
# Ejecutar tests una sola vez
npm test

# Ejecutar tests en modo watch
ng test

# Generar reporte de cobertura
ng test --code-coverage
```

Los tests están localizados junto a sus archivos correspondientes con extensión `.spec.ts`:
- `app.component.spec.ts`
- `services/*.spec.ts`
- `components/**/*.spec.ts`

## 🏗️ Compilación

```bash
# Build para producción
npm run build

# Los artefactos se guardarán en: dist/
```

Los archivos compilados estarán optimizados y listos para deployment.

## 🐳 Docker

La aplicación incluye un `Dockerfile` para containerización:

```bash
# Construir imagen
docker build -t front-async .

# Ejecutar contenedor
docker run -p 80:80 front-async
```

## 📝 Interfaz de Usuario

La aplicación usa **Angular Material** para una interfaz moderna y responsiva con:
- Material Toolbar
- Material Tabs
- Material Icons
- Material Design responsivo

## 🔄 Flujo de Datos

1. **Configuración**: Usuario configura servidor y credenciales en Settings
2. **Autenticación**: Se obtienen credenciales del servidor
3. **Conexión**: Se establece WebSocket/SSE con el servidor
4. **Eventos**: Se reciben y procesan mensajes en tiempo real
5. **Visualización**: Los logs y requests se actualizan automáticamente

## 🛠️ Desarrollo

### Crear un nuevo componente

```bash
ng generate component components/nuevo-componente
```

### Crear un nuevo servicio

```bash
ng generate service services/nuevo-servicio
```

### Agregar modelo de datos

Crear nuevos archivos de interfaz en `src/app/models/`

## 📦 Dependencias Principales

| Paquete | Versión | Propósito |
|---------|---------|----------|
| @angular/core | 20.3.16 | Core framework |
| @angular/material | 20.2.14 | Componentes UI |
| rxjs | 7.8.2 | Programación reactiva |
| uuid | 11.1.0 | Generación de IDs únicos |
| express | 4.18.4 | Mock server |
| ws | 8.13.0 | WebSocket para mock server |

## 🐛 Troubleshooting

### Problemas de conexión
- Verificar que el servidor backend está ejecutándose
- Revisar la URL del servidor en Settings
- Comprobar credenciales de canal

### Logs no aparecen
- Asegurar que la conexión WebSocket está establecida
- Verificar que los eventos se están emitiendo desde el servidor
- Revisar la consola del navegador para errores

### Build fallido
- Limpiar `node_modules`: `rm -rf node_modules && npm install`
- Limpiar cache de TypeScript: `ng clean`
- Verificar versión de Node.js (se requiere 18+)

## 📄 Licencia

Este proyecto es propiedad de Banco [Bacolombia] - Todos los derechos reservados.

## 👥 Contribución

Para reportar bugs o sugerir mejoras, contactar al equipo de desarrollo.

## 📚 Referencias Adicionales

- [Angular Documentation](https://angular.io/docs)
- [Angular Material](https://material.angular.io/)
- [RxJS Documentation](https://rxjs.dev/)
- [WebSocket API](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket)
- [Server-Sent Events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events)
