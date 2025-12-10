# 🐾 PetCare - Frontend Mobile

Aplicación móvil para gestión integral del cuidado de mascotas, desarrollada con React Native.

## 📋 Descripción

PetCare es una aplicación móvil multiplataforma que permite a los dueños de mascotas gestionar de manera eficiente el cuidado de sus animales, incluyendo recordatorios de salud, planes de cuidado, localización de veterinarias cercanas y un asistente de chat con IA.

## 🚀 Características principales

- 🔐 Sistema de autenticación con recuperación de contraseña
- 🐶 Gestión completa de mascotas (CRUD con imágenes)
- 📅 Sistema de recordatorios con notificaciones push
- 📋 Planes de cuidado personalizados
- 🗺️ Mapa de veterinarias cercanas con Google Maps
- 💬 Chat con asistente IA integrado
- 🎨 Modo claro/oscuro
- 📱 Soporte para Android e iOS

## 🛠️ Stack tecnológico

- **Framework:** React Native 0.82
- **Lenguaje:** TypeScript
- **Navegación:** React Navigation 7
- **UI:** React Native Vector Icons, Linear Gradient
- **Mapas:** React Native Maps + Google Places API
- **Notificaciones:** Notifee
- **Estado local:** AsyncStorage
- **Gestos:** React Native Gesture Handler + Reanimated

## 📦 Prerequisitos

- Node.js >= 20
- React Native CLI
- Android Studio (para Android)
- Xcode (para iOS, solo en macOS)
- JDK 21

## ⚙️ Instalación

1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/ESTAPIA/Fontend-PetCare-.git
   cd Fontend-PetCare-
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno:**

   Crea un archivo `.env` en la raíz del proyecto basándote en `.env.example`:
   ```bash
   cp .env.example .env
   ```

   Completa las variables requeridas:
   ```env
   API_BASE_URL=https://tu-backend-url.com
   GOOGLE_MAPS_API_KEY=tu_api_key_de_google_maps
   ```

4. **Instalar dependencias de iOS (solo macOS):**
   ```bash
   cd ios && pod install && cd ..
   ```

## 🏃 Ejecución

### Android
```bash
npm run android
```

### iOS
```bash
npm run ios
```

### Modo desarrollo (Metro Bundler)
```bash
npm start
```

## 🔧 Scripts disponibles

- `npm run android` - Ejecutar en Android
- `npm run ios` - Ejecutar en iOS
- `npm start` - Iniciar Metro Bundler
- `npm run lint` - Ejecutar ESLint
- `npm test` - Ejecutar tests con Jest

## 📁 Estructura del proyecto

```
src/
├── assets/          # Recursos estáticos (imágenes, fuentes)
├── components/      # Componentes reutilizables organizados por módulo
├── constants/       # Constantes (colores, tipografía)
├── contexts/        # Contextos de React (temas, walkthroughs)
├── hooks/           # Custom hooks
├── models/          # Tipos e interfaces TypeScript
├── navigation/      # Configuración de navegación
├── screens/         # Pantallas de la aplicación
└── services/        # Servicios API y lógica de negocio
```

## 🔑 Configuración de API Keys

### Google Maps API Key

1. Obtén tu API Key en [Google Cloud Console](https://console.cloud.google.com/)
2. Activa las siguientes APIs:
   - Maps SDK for Android
   - Maps SDK for iOS
   - Places API
   - Geocoding API
3. Agrega la key en tu archivo `.env`

### Backend API

El backend debe estar ejecutándose y accesible. Configura la URL completa en `API_BASE_URL`.

## 📱 Generación de APK

Para generar un APK de prueba:

```bash
cd android
./gradlew clean
./gradlew assembleRelease
```

El APK se generará en: `android/app/build/outputs/apk/release/`

## 🤝 Contribución

Las contribuciones son bienvenidas. Por favor:

1. Crea un fork del proyecto
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -m 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto es privado y de uso exclusivo del equipo de desarrollo de PetCare.

## 📞 Soporte

Para reportar problemas o solicitar nuevas funcionalidades, abre un issue en el repositorio.

---

Desarrollado con ❤️ para el cuidado de tus mascotas

# Getting Started

> **Note**: Make sure you have completed the [Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment) guide before proceeding.

## Step 1: Start Metro

First, you will need to run **Metro**, the JavaScript build tool for React Native.

To start the Metro dev server, run the following command from the root of your React Native project:

```sh
# Using npm
npm start

# OR using Yarn
yarn start
```

## Step 2: Build and run your app

With Metro running, open a new terminal window/pane from the root of your React Native project, and use one of the following commands to build and run your Android or iOS app:

### Android

```sh
# Using npm
npm run android

# OR using Yarn
yarn android
```

### iOS

For iOS, remember to install CocoaPods dependencies (this only needs to be run on first clone or after updating native deps).

The first time you create a new project, run the Ruby bundler to install CocoaPods itself:

```sh
bundle install
```

Then, and every time you update your native dependencies, run:

```sh
bundle exec pod install
```

For more information, please visit [CocoaPods Getting Started guide](https://guides.cocoapods.org/using/getting-started.html).

```sh
# Using npm
npm run ios

# OR using Yarn
yarn ios
```

If everything is set up correctly, you should see your new app running in the Android Emulator, iOS Simulator, or your connected device.

This is one way to run your app — you can also build it directly from Android Studio or Xcode.

## Step 3: Modify your app

Now that you have successfully run the app, let's make changes!

Open `App.tsx` in your text editor of choice and make some changes. When you save, your app will automatically update and reflect these changes — this is powered by [Fast Refresh](https://reactnative.dev/docs/fast-refresh).

When you want to forcefully reload, for example to reset the state of your app, you can perform a full reload:

- **Android**: Press the <kbd>R</kbd> key twice or select **"Reload"** from the **Dev Menu**, accessed via <kbd>Ctrl</kbd> + <kbd>M</kbd> (Windows/Linux) or <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> (macOS).
- **iOS**: Press <kbd>R</kbd> in iOS Simulator.

## Congratulations! :tada:

You've successfully run and modified your React Native App. :partying_face:

### Now what?

- If you want to add this new React Native code to an existing application, check out the [Integration guide](https://reactnative.dev/docs/integration-with-existing-apps).
- If you're curious to learn more about React Native, check out the [docs](https://reactnative.dev/docs/getting-started).

# Troubleshooting

If you're having issues getting the above steps to work, see the [Troubleshooting](https://reactnative.dev/docs/troubleshooting) page.

# Learn More

To learn more about React Native, take a look at the following resources:

- [React Native Website](https://reactnative.dev) - learn more about React Native.
- [Getting Started](https://reactnative.dev/docs/environment-setup) - an **overview** of React Native and how setup your environment.
- [Learn the Basics](https://reactnative.dev/docs/getting-started) - a **guided tour** of the React Native **basics**.
- [Blog](https://reactnative.dev/blog) - read the latest official React Native **Blog** posts.
- [`@facebook/react-native`](https://github.com/facebook/react-native) - the Open Source; GitHub **repository** for React Native.
