/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    // =========================================================================
    // 1. General Dependency Hygiene
    // =========================================================================
    {
      name: 'no-circular',
      severity: 'error',
      comment:
        'Circular dependencies are forbidden. Extract shared contracts into an interface file (e.g. router-interface.ts or *-interface.ts).',
      from: {},
      to: {
        circular: true,
      },
    },
    {
      name: 'no-orphans-in-layers',
      severity: 'error',
      comment:
        'Every file in src/api, src/domain, or src/infrastructure must be wired and referenced (register concrete classes in src/api/di/container.ts and mount routes in src/api/routes.ts).',
      from: {
        orphan: true,
        path: '^src/(api|domain|infrastructure)/',
        pathNot: ['\\.d\\.ts$'],
      },
      to: {},
    },
    {
      name: 'not-to-unresolvable',
      severity: 'error',
      comment: 'Do not import modules that cannot be resolved.',
      from: {},
      to: {
        couldNotResolve: true,
      },
    },
    {
      name: 'not-to-dev-dep',
      severity: 'error',
      comment: 'Production code under src/ must not import devDependencies.',
      from: {
        path: '^src/',
      },
      to: {
        dependencyTypes: ['npm-dev'],
      },
    },

    // =========================================================================
    // 2. Domain Layer Boundaries (Pure Business Core)
    // =========================================================================
    {
      name: 'domain-no-api-cmd-config',
      severity: 'error',
      comment:
        'Domain layer (src/domain) must not depend on src/api, src/cmd, or src/config. Pass data/config via interfaces or constructors.',
      from: {
        path: '^src/domain/',
      },
      to: {
        path: '^src/(api|cmd|config|index\\.ts$)',
      },
    },
    {
      name: 'domain-no-concrete-infrastructure',
      severity: 'error',
      comment:
        'Domain layer (src/domain) may only import infrastructure interface contracts (*-interface.ts), never concrete repositories, adapters, or PostgresPool.',
      from: {
        path: '^src/domain/',
      },
      to: {
        path: '^src/infrastructure/',
        pathNot: '-interface\\.ts$',
      },
    },
    {
      name: 'domain-no-framework-or-io-packages',
      severity: 'error',
      comment:
        'Domain layer (src/domain) must stay pure business logic — never import express, axios, pg, cors, helmet, dotenv, or node http.',
      from: {
        path: '^src/domain/',
      },
      to: {
        path: '^(node_modules/(express|axios|pg|cors|helmet|dotenv)(/|$)|(node:)?https?$)',
      },
    },
    {
      name: 'domain-entity-is-pure',
      severity: 'error',
      comment:
        'Domain entities (entity.ts) must hold pure state and domain behavior only — do not import src/infrastructure or domain services.',
      from: {
        path: '^src/domain/[^/]+/entity\\.ts$',
      },
      to: {
        path: '^(src/infrastructure/|src/domain/.+/service\\.ts$)',
      },
    },

    // =========================================================================
    // 3. API & Transport Layer Boundaries (Composition Root = container.ts)
    // =========================================================================
    {
      name: 'api-no-infrastructure-or-config-outside-di',
      severity: 'error',
      comment:
        'Only src/api/di/container.ts (Composition Root) may import src/infrastructure or src/config. Controllers, routes, and middlewares must depend on interfaces.',
      from: {
        path: '^src/api/',
        pathNot: '^src/api/di/container\\.ts$',
      },
      to: {
        path: '^src/(infrastructure|config)/',
      },
    },
    {
      name: 'api-no-concrete-domain-service-outside-di',
      severity: 'error',
      comment:
        'Only src/api/di/container.ts may import concrete domain services (src/domain/*/service.ts). Controllers must depend on src/domain/*/interface.ts.',
      from: {
        path: '^src/api/',
        pathNot: '^src/api/di/container\\.ts$',
      },
      to: {
        path: '^src/domain/.+/service\\.ts$',
      },
    },
    {
      name: 'api-no-db-or-http-clients',
      severity: 'error',
      comment: 'API layer (src/api) must never import pg or axios directly. Route DB and HTTP calls through domain services and infrastructure.',
      from: {
        path: '^src/api/',
      },
      to: {
        path: '^node_modules/(pg|axios)(/|$)',
      },
    },

    // =========================================================================
    // 4. Infrastructure Layer Boundaries (DB, Repositories, External Adapters)
    // =========================================================================
    {
      name: 'infrastructure-no-api-or-cmd',
      severity: 'error',
      comment: 'Infrastructure layer (src/infrastructure) must never depend on src/api, src/cmd, or express.',
      from: {
        path: '^src/infrastructure/',
      },
      to: {
        path: '^(src/(api|cmd|index\\.ts$)|node_modules/express(/|$))',
      },
    },
    {
      name: 'infrastructure-no-domain-service',
      severity: 'error',
      comment:
        'Infrastructure (repositories/adapters) must not import domain services or service interfaces. Only reference domain entity.ts or model.ts.',
      from: {
        path: '^src/infrastructure/',
      },
      to: {
        path: '^src/domain/.+/(service|interface)\\.ts$',
      },
    },
    {
      name: 'repository-no-http-client-or-adapter',
      severity: 'error',
      comment: 'Repositories handle database persistence only — do not import axios or src/infrastructure/adapters.',
      from: {
        path: '^src/infrastructure/repositories/',
      },
      to: {
        path: '^(node_modules/axios(/|$)|src/infrastructure/adapters/)',
      },
    },
    {
      name: 'adapter-no-database-or-repository',
      severity: 'error',
      comment: 'External adapters handle upstream HTTP/API calls only — do not import pg, src/infrastructure/db, or src/infrastructure/repositories.',
      from: {
        path: '^src/infrastructure/adapters/',
      },
      to: {
        path: '^(node_modules/pg(/|$)|src/infrastructure/(db|repositories)/)',
      },
    },

    // =========================================================================
    // 5. Cross-Cutting Support Layers (Helpers & Config)
    // =========================================================================
    {
      name: 'helpers-no-app-layers',
      severity: 'error',
      comment: 'src/helpers must remain pure cross-cutting utilities and never import api, domain, infrastructure, cmd, or config.',
      from: {
        path: '^src/helpers/',
      },
      to: {
        path: '^src/(api|domain|infrastructure|cmd|config|index\\.ts$)',
      },
    },
    {
      name: 'config-no-app-layers',
      severity: 'error',
      comment: 'src/config must not import api, domain, infrastructure, cmd, or helpers.',
      from: {
        path: '^src/config/',
      },
      to: {
        path: '^src/(api|domain|infrastructure|cmd|helpers|index\\.ts$)',
      },
    },
  ],
  options: {
    doNotFollow: {
      path: ['node_modules'],
    },
    tsPreCompilationDeps: true,
    tsConfig: {
      fileName: 'tsconfig.json',
    },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default', 'types'],
      mainFields: ['main', 'types', 'typings'],
    },
    reporterOptions: {
      dot: {
        collapsePattern: 'node_modules/(?:@[^/]+/[^/]+|[^/]+)',
      },
      text: {
        highlightFocused: true,
      },
    },
  },
};
