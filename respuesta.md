Prisma tiene ahora mismo **4 componentes** (están en `src/components/`):

| Componente | Para qué sirve | Opciones |
|---|---|---|
| **Button** | Botones para hacer una acción | `primary`, `secondary`, `ghost`, `danger`; tamaños `sm`, `md`, `lg`; iconos a los lados; ancho completo |
| **Input** | Campos de texto de formularios | Etiqueta obligatoria, texto de ayuda, mensaje de error, icono, tamaños `sm`, `md`, `lg` |
| **Card** | Tarjetas que agrupan contenido | `outlined`, `elevated`, `filled`; dos piezas extra: `CardHeader` (título, descripción, icono y algo a la derecha) y `CardFooter` (la zona de botones de abajo) |
| **Badge** | Etiquetas pequeñas de estado | `neutral`, `info`, `success`, `warning`, `danger`; tamaños `sm`, `md`; icono |

**Para avisar sin interrumpir, el sistema todavía no tiene la pieza adecuada.** Ese papel lo haría un aviso que aparece un momento en una esquina y se va solo (lo que se suele llamar *toast*), o una franja de aviso fija dentro de la pantalla (una *alerta*). El README los tiene previstos ("avisos"), pero aún no se han construido.

Hasta que existan, la mejor opción con lo que hay es **Badge**, con la variante que toque (`info`, `warning`, `success`…) y un icono de Tabler. Se coloca junto al contenido al que se refiere, por ejemplo en la parte derecha del `CardHeader` de un medicamento, con un texto como "Toma pendiente". No bloquea nada, y su color y su icono dan el significado. Su límite es que sirve para un estado corto, no para un mensaje con una explicación o una acción.

Si hace falta un mensaje más largo, se puede hacer a mano con una `Card` de variante `filled` y un `CardHeader` con icono. Pero sería una solución de paso: lo correcto sería crear un componente de aviso propio. En ese caso habría que hacer dos cosas para que los lectores de pantalla lo lean sin mover a la persona de donde está: marcarlo como `role="status"`, y usar `aria-live="polite"`, que espera a que el lector de pantalla termine lo que está leyendo antes de anunciarlo.

¿Quieres que cree ese componente de aviso en tu rama?
