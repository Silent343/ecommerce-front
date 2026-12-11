# Luma

Tienda Angular y TypeScript con interfaz en español e inglés.

## Desarrollo local

El frontend requiere Node.js 20.19+, 22.12+ o 24.x. Para levantar la tienda y los servicios de datos, ejecuta en la carpeta del backend:

```powershell
docker compose -f docker-compose.yml -f compose.data.yml up --build -d
```

En esta máquina el archivo local .env asigna al gateway el puerto 18080 y a PostgreSQL el 15432. En la carpeta ecommerce-front, instala las dependencias y arranca Angular:

```powershell
npm.cmd ci
$env:LUMA_GATEWAY_URL = 'http://127.0.0.1:18080'
npm.cmd run start:api -- --host 127.0.0.1
```

Angular reenvía /api al gateway. Si omites LUMA_GATEWAY_URL, el proxy usa 127.0.0.1:8080. En producción, configura en el host el proxy /api y la resolución de rutas Angular a index.html. Para usar el catálogo y carrito de demostración en el puerto 4201, ejecuta `npm.cmd start -- --port 4201`.

## Vistas de Angular

Todas están bajo [http://localhost:4200](http://localhost:4200).

| Vista | Cómo abrirla |
| --- | --- |
| Catálogo, categorías, búsqueda y ordenación | `/` |
| Detalle de producto | Haz clic en un producto. La ruta es `/product/:id` |
| Registro, inicio de sesión y perfil | `/account` |
| Carrito y checkout | `/cart`, después de iniciar sesión |
| Historial de pedidos | `/orders` |
| Estado del pedido, pago y número de comprobante | Entra en un pedido desde el historial. La ruta es `/orders/:id` |
| Notificaciones | `/notifications`, también accesible desde Mi cuenta |
| Administración | Escribe `/admin` y entra con una cuenta cuyo rol sea ADMIN |

En el entorno local, un operador autorizado puede asignar ADMIN a una cuenta de desarrollo que ya se haya registrado. Obtén su UUID desde la respuesta del registro o desde la tabla users de users_db. Desde la carpeta del backend, abre psql con el usuario configurado en POSTGRES_USER:

```powershell
docker compose exec postgres psql -U postgres -d users_db
```

Usa el UUID de la cuenta y vuelve a iniciar sesión desde /admin.

```sql
UPDATE users
SET role = 'ADMIN'
WHERE id = 'UUID_DE_LA_CUENTA' AND role = 'CUSTOMER'
RETURNING id;
```

## Componentes del backend

| Componente | Dónde verlo |
| --- | --- |
| API Gateway | [Catálogo JSON](http://localhost:18080/api/products) y [salud](http://localhost:18080/actuator/health) |
| Eureka | [Servicios registrados](http://localhost:8761/) |
| RabbitMQ | [Consola de RabbitMQ](http://localhost:15672/). Usa las credenciales locales de RabbitMQ que ya configuraste |
| Pedidos, pagos y notificaciones | Vistas `/orders` y `/notifications`. Los servicios Docker se llaman orders-service, payment-service y notification-service |
| ETL, data lake y warehouse | En `/admin`, abre **Relaciones de pedidos** y pega el UUID completo que aparece en la URL del pedido. Las aristas muestran la procedencia del evento. En **Reportes de ventas**, elige un rango de fechas y descarga el CSV |
| RAG y GraphRAG | En `/admin`, abre **Indexar documento** para subir TXT o Markdown y asociarlo a un pedido si corresponde. Usa **Consulta documental** para preguntar y revisar fuentes y relaciones |
| pgvector y Ollama | Los contenedores documents-db y ollama respaldan las funciones documentales. En esta máquina, OLLAMA_CHAT_MODEL selecciona qwen2.5:1.5b para CPU. Lista los modelos con `docker compose -f docker-compose.yml -f compose.data.yml exec ollama ollama list` |
| n8n | [Editor de n8n](http://localhost:5678/). El workflow daily-sales.json está en infra/n8n/workflows del backend. El procedimiento de importación y la credencial requerida están en docs/backend-architecture.md |
| Anclaje blockchain, Kubernetes y Vercel | Instrucciones y manifiestos en docs/backend-architecture.md, infra/kubernetes, infra/blockchain y vercel.json del backend |

Para ver los archivos del data lake y consultar la proyección relacional, ejecuta en la carpeta del backend:

```powershell
docker compose -f docker-compose.yml -f compose.data.yml exec admin-data-service ls -R /lake
docker compose -f docker-compose.yml -f compose.data.yml exec warehouse-db psql -U warehouse -d warehouse -c 'TABLE daily_sales;'
```

El pago del entorno de desarrollo lo ejecuta el servicio de pagos con una pasarela simulada. Los nombres y las descripciones del catálogo conectado llegan en el idioma registrado por el backend.

## Arquitectura y verificación

Cada contexto en src/app/contexts incluye domain, application, infrastructure e interface. Los contextos son catálogo, identidad, pedidos, pagos, notificaciones y administración. Los puertos de aplicación se conectan a sus adaptadores en src/app/config/app-config.ts.

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run build:api
```

Las fotos de portada y del catálogo de demostración se generaron con ImageGen y se guardan en public/images.
