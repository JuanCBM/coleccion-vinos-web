# ColeccionVinosWeb

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 19.2.9.

## Development server

To start a local development server, run:

```bash
npm start
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Wine data

Edit `src/assets/data/wines.csv`, one line per wine, and put its photos in `src/assets/images`.

- `bottles`: bottles available. To retire a wine, delete its line.
- `region`, `aging`, `winery`, `format`, `condition`: shown on the wine page. Only `region` is required.
- `featured`: position in "Botellas destacadas", or empty.

The build stops if a photo is missing. The contact email is in `src/app/core/selection.service.ts`.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
npm run build
```

Both commands first run `npm run images`, which turns the originals in `src/assets/images` into the WebP files the app serves (`src/assets/images-web`, not versioned).

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.

