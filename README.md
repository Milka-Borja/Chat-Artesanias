# Aya Uma Chat

## Arquitectura

- `src/domain/entities` contiene los modelos de la aplicación.
- `src/domain/repositories` define los contratos de autenticación, productos,
  salas y mensajes. `ChatRepository` reúne los contratos de productos, salas y
  mensajes para las implementaciones existentes.
- `src/domain/usecases` contiene los casos de uso y sus validaciones; cada uno
  recibe el contrato del dominio que necesita.
- `src/data` contiene los clientes y repositorios de Appwrite y Supabase, así
  como los mappers. Las implementaciones dependen de los contratos del dominio.
- `src/presentation/screens` y `src/presentation/components` presentan la
  interfaz. Los hooks de `src/presentation/hooks` coordinan autenticación,
  catálogo y salas, y mensajes mediante los casos de uso.
- `App.tsx` construye los repositorios y casos de uso, conecta los hooks y
  selecciona las pantallas. Actualmente utiliza Appwrite.

Para cambiar de proveedor, sustituye las implementaciones de autenticación y
chat en `App.tsx` por las de Supabase y configura el servicio correspondiente.
Cambiar los repositorios no migra automáticamente usuarios, datos, imágenes,
sesiones ni permisos. Las reglas de acceso y el tiempo real deben verificarse
en el proveedor elegido.

## Comprobaciones

```sh
npx tsc --noEmit
npm run lint
```
