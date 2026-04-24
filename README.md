# Refactor Serverless Coffee - Auth Challenge

Este proyecto implementa un flujo de autenticacion por desafio (challenge) usando AWS CDK y TypeScript.

Incluye:

- API HTTP con dos endpoints para crear y verificar desafios.
- Persistencia en DynamoDB.
- Envio de codigo por SMS con Amazon SNS.
- Arquitectura por capas con enfoque de dominio (puertos y adaptadores).

## Origen del proyecto

Este trabajo esta basado en una refactorizacion del repositorio oficial:

https://github.com/aws-samples/serverless-coffee

## Arquitectura

El stack principal crea un contexto de autenticacion con estos componentes:

- API Gateway HTTP API.
- Lambda DefineChallenge.
- Lambda VerifyChallenge.
- Tabla DynamoDB ChallengeTable.

Estructura funcional del modulo auth:

- Dominio: reglas del agregado AuthenticationChallenge y value objects.
- Aplicacion: casos de uso DefineChallengeUseCase y VerifyChallengeUseCase.
- Infraestructura:
	- Adaptadores primarios (handlers Lambda).
	- Adaptadores secundarios (DynamoDB, SNS, generador de ID).

## Reglas de negocio principales

- El numero de telefono debe venir en formato E.164 (ejemplo: +5491160000100).
- El codigo de verificacion tiene 6 digitos.
- Cada desafio vence en 5 minutos.
- Un desafio pasa a estado expired luego de 3 intentos fallidos.
- Si el codigo es correcto, el estado pasa a verified.

## Endpoints

Una vez desplegado, CDK expone el output AuthApiEndpoint.

### 1) Crear desafio

- Metodo: POST
- Ruta: /challenge
- Body esperado:

```json
{
	"phoneNumber": "+5491160000100"
}
```

Respuesta exitosa (200):

```json
{
	"message": "Challenge defined successfully",
	"result": {
		"id": "uuid",
		"phoneNumber": "+5491160000100",
		"code": "123456",
		"attempts": 0,
		"expiresAt": "2026-04-23T12:00:00.000Z",
		"status": "pending"
	}
}
```

### 2) Verificar desafio

- Metodo: POST
- Ruta: /challenge/verify
- Body esperado:

```json
{
	"id": "uuid-del-challenge",
	"code": "123456"
}
```

Respuesta exitosa (200):

```json
{
	"message": "Challenge verified successfully",
	"result": true
}
```

Si no existe el desafio o el codigo es invalido, retorna 404.

## Requisitos

- Node.js 20 o superior para desarrollo local.
- AWS CDK CLI instalado.
- Credenciales AWS configuradas para desplegar.

## Instalacion y uso

1. Instalar dependencias:

```bash
npm install
```

2. Compilar:

```bash
npm run build
```

3. Ejecutar tests:

```bash
npm run test
```

4. Sintetizar CloudFormation:

```bash
npx cdk synth
```

5. Desplegar:

```bash
npx cdk deploy
```

## Comandos utiles

- npm run build: compila TypeScript.
- npm run watch: recompila en modo watch.
- npm run test: ejecuta tests con Jest.
- npx cdk diff: compara stack local vs desplegado.
- npx cdk synth: genera plantilla CloudFormation.
- npx cdk deploy: despliega infraestructura en AWS.

## Testing

El proyecto incluye pruebas unitarias para:

- Casos de uso de aplicacion.
- Agregado de dominio.
- Handlers primarios.
- Repositorio de infraestructura.

Directorio de pruebas: test/

## Notas

- La tabla DynamoDB usa PAY_PER_REQUEST.
- El RemovalPolicy de la tabla esta configurado como DESTROY.
- Las Lambdas usan runtime Node.js 22.x, arquitectura ARM64 y tracing activo.
