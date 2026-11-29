# Historias de usuario - Fleet Control

## HU-01. Validación de fecha y hora al programar servicios
Como administradora del sistema, quiero que la aplicación valide la fecha y hora de los servicios, para evitar programaciones en momentos que ya han pasado.

Criterios de aceptación:
- El sistema debe aceptar fechas y horas futuras.
- El sistema debe rechazar fechas anteriores al momento actual.
- Si la fecha corresponde al día actual, debe rechazar horas que ya hayan pasado.
- Debe informar al usuario cuando la programación no sea válida.

Tipo de mantenimiento: perfectivo.

## HU-02. Validación del kilometraje de los vehículos
Como administradora, quiero que el sistema impida registrar un kilometraje inferior al último valor guardado, para conservar la consistencia de la información del vehículo.

Criterios de aceptación:
- Al editar un vehículo, el kilometraje nuevo no puede ser inferior al anterior.
- Se deben aceptar valores iguales o superiores al kilometraje registrado.
- Si el valor no cumple la condición, el sistema debe mostrar un mensaje y conservar el registro anterior.

Tipo de mantenimiento: perfectivo.

## HU-03. Corrección de la exportación de reportes
Como administradora, quiero que el archivo CSV exporte los resultados correspondientes al estado seleccionado, para que la información descargada coincida con el filtro aplicado en pantalla.

Criterios de aceptación:
- Si se selecciona un estado, el archivo debe incluir únicamente servicios de ese estado.
- Si se selecciona "Todos los estados", debe incluir todos los servicios.
- El archivo debe conservar las columnas de fecha, hora, ruta, vehículo, conductor y estado.

Tipo de mantenimiento: correctivo.

## HU-04. Filtro de reportes por intervalo de fechas
Como administradora, quiero consultar los servicios entre dos fechas, para revisar la operación durante un periodo específico.

Criterios de aceptación:
- El reporte debe permitir seleccionar una fecha inicial y una final.
- Debe mostrar los servicios comprendidos en el intervalo seleccionado.
- La fecha inicial no puede ser posterior a la fecha final.
- El usuario debe poder volver a consultar todos los registros.

Tipo de mantenimiento: perfectivo.

## HU-05. Indicadores de servicios por estado en el dashboard
Como administradora, quiero visualizar la cantidad de servicios según su estado, para conocer de forma rápida la situación de la operación.

Criterios de aceptación:
- El dashboard debe mostrar la cantidad de servicios programados.
- Debe mostrar también los servicios en curso, finalizados y cancelados.
- Los indicadores deben actualizarse al cambiar los estados de los servicios.
- Los valores deben corresponder a los registros almacenados.

Tipo de mantenimiento: perfectivo.
