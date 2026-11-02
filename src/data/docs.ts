import { Ionicons } from '@expo/vector-icons';

export type IconName = keyof typeof Ionicons.glyphMap;

export type Block =
  | { t: 'h'; text: string }
  | { t: 'p'; text: string }
  | { t: 'list'; items: string[] }
  | { t: 'check'; items: string[] }
  | { t: 'code'; code: string };

export interface DocPage {
  id: string;
  title: string;
  summary: string;
  icon: IconName;
  blocks: Block[];
}

export interface Section {
  id: string;
  title: string;
  subtitle: string;
  icon: IconName;
  pages: DocPage[];
}

/**
 * All documentation lives in this file, so the app works fully offline.
 * To add a page: add an object to a section's `pages` array.
 */
export const SECTIONS: Section[] = [
  {
    id: 'introduction',
    title: 'Introduction',
    subtitle: 'Get started with NestJS',
    icon: 'book',
    pages: [
      {
        id: 'getting-started',
        title: 'Getting Started',
        summary: 'Set up your environment and create your first NestJS application.',
        icon: 'rocket',
        blocks: [
          { t: 'h', text: '1. Prerequisites' },
          { t: 'p', text: 'Before you begin, make sure you have the following installed:' },
          { t: 'check', items: ['Node.js (>= 20.x)', 'npm or yarn', 'A code editor (VS Code)'] },
          { t: 'h', text: '2. Create a new project' },
          { t: 'p', text: 'You can use the Nest CLI to create a new project:' },
          { t: 'code', code: 'npm i -g @nestjs/cli\nnest new my-app' },
          { t: 'h', text: '3. Run the app' },
          { t: 'code', code: 'cd my-app\nnpm run start:dev' },
          { t: 'p', text: 'The server listens on port 3000 by default. Open http://localhost:3000 to see your first response.' },
          { t: 'h', text: '4. Project structure' },
          { t: 'list', items: [
            'main.ts: the entry file that bootstraps the app',
            'app.module.ts: the root module',
            'app.controller.ts: a basic controller with one route',
            'app.service.ts: a basic provider with one method',
          ] },
        ],
      },
    ],
  },
  {
    id: 'fundamentals',
    title: 'Fundamentals',
    subtitle: 'Core concepts and features',
    icon: 'cube',
    pages: [
      {
        id: 'controllers',
        title: 'Controllers',
        summary: 'Handle incoming requests and return responses to the client.',
        icon: 'cube',
        blocks: [
          { t: 'p', text: 'Controllers receive specific requests for the application. The routing mechanism decides which controller handles each request.' },
          { t: 'h', text: 'Basic controller' },
          { t: 'code', code: `import { Controller, Get, Post, Body, Param } from '@nestjs/common';

@Controller('cats')
export class CatsController {
  @Get()
  findAll(): string {
    return 'This action returns all cats';
  }

  @Get(':id')
  findOne(@Param('id') id: string): string {
    return 'This action returns cat #' + id;
  }

  @Post()
  create(@Body() dto: CreateCatDto) {
    return 'This action adds a new cat';
  }
}` },
          { t: 'p', text: 'Controllers must be listed in the controllers array of a module before Nest can use them.' },
        ],
      },
      {
        id: 'providers',
        title: 'Providers',
        summary: 'Use providers for dependency injection.',
        icon: 'layers',
        blocks: [
          { t: 'p', text: 'Many Nest classes can be providers: services, repositories, factories, helpers. A provider can be injected as a dependency, so objects can form relationships with each other.' },
          { t: 'h', text: 'A simple service' },
          { t: 'code', code: `import { Injectable } from '@nestjs/common';

@Injectable()
export class CatsService {
  private readonly cats: string[] = [];

  create(name: string) {
    this.cats.push(name);
  }

  findAll(): string[] {
    return this.cats;
  }
}` },
          { t: 'h', text: 'Constructor injection' },
          { t: 'code', code: `@Controller('cats')
export class CatsController {
  constructor(private catsService: CatsService) {}
}` },
          { t: 'p', text: 'Register the provider in the providers array of a module so Nest can resolve it.' },
        ],
      },
      {
        id: 'modules',
        title: 'Modules',
        summary: 'Organize your application into cohesive blocks.',
        icon: 'cube',
        blocks: [
          { t: 'p', text: 'A module is a class annotated with @Module(). Every application has at least one root module, which is the starting point of the application graph.' },
          { t: 'code', code: `import { Module } from '@nestjs/common';

@Module({
  controllers: [CatsController],
  providers: [CatsService],
  exports: [CatsService],
})
export class CatsModule {}` },
          { t: 'list', items: [
            'providers: classes instantiated by the Nest injector',
            'controllers: controllers defined in this module',
            'imports: modules whose exported providers are needed here',
            'exports: providers other modules can use',
          ] },
        ],
      },
      {
        id: 'middleware',
        title: 'Middleware',
        summary: 'Run code before the route handler.',
        icon: 'git-network',
        blocks: [
          { t: 'p', text: 'Middleware is a function called before the route handler. It can read and change the request and response objects, or end the request cycle.' },
          { t: 'code', code: `@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    console.log('Request...');
    next();
  }
}` },
          { t: 'h', text: 'Applying middleware' },
          { t: 'code', code: `export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('cats');
  }
}` },
        ],
      },
      {
        id: 'guards',
        title: 'Guards',
        summary: 'Decide whether a request can reach the route handler.',
        icon: 'shield-checkmark',
        blocks: [
          { t: 'p', text: 'A guard implements the CanActivate interface. Guards run after middleware and before interceptors and pipes. They are mainly used for authorization.' },
          { t: 'code', code: `@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    return validateRequest(request);
  }
}` },
          { t: 'h', text: 'Using a guard' },
          { t: 'code', code: `@Controller('cats')
@UseGuards(AuthGuard)
export class CatsController {}` },
        ],
      },
      {
        id: 'pipes',
        title: 'Pipes',
        summary: 'Transform and validate incoming data.',
        icon: 'git-network',
        blocks: [
          { t: 'p', text: 'A pipe either transforms input data into the desired form or validates it, throwing an exception when the data is wrong.' },
          { t: 'code', code: `@Get(':id')
findOne(@Param('id', ParseIntPipe) id: number) {
  return this.catsService.findOne(id);
}` },
          { t: 'h', text: 'Global validation' },
          { t: 'code', code: `// main.ts
app.useGlobalPipes(new ValidationPipe());` },
          { t: 'p', text: 'ValidationPipe works with the class-validator and class-transformer packages.' },
        ],
      },
      {
        id: 'interceptors',
        title: 'Interceptors',
        summary: 'Bind extra logic before and after method execution.',
        icon: 'layers',
        blocks: [
          { t: 'p', text: 'Interceptors implement NestInterceptor. They can map results, add logging, handle timeouts, and cache responses.' },
          { t: 'code', code: `@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const now = Date.now();
    return next
      .handle()
      .pipe(tap(() => console.log('Took ' + (Date.now() - now) + 'ms')));
  }
}` },
        ],
      },
      {
        id: 'exception-filters',
        title: 'Exception filters',
        summary: 'Control how errors are returned to the client.',
        icon: 'shield-checkmark',
        blocks: [
          { t: 'p', text: 'Nest has a built-in exceptions layer that turns unhandled exceptions into friendly responses. Throw an HttpException to send a specific status code.' },
          { t: 'code', code: `throw new HttpException('Forbidden', HttpStatus.FORBIDDEN);` },
          { t: 'h', text: 'Custom filter' },
          { t: 'code', code: `@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse();
    res.status(exception.getStatus()).json({
      statusCode: exception.getStatus(),
      message: exception.message,
    });
  }
}` },
        ],
      },
    ],
  },
  {
    id: 'application',
    title: 'Application',
    subtitle: 'Build and structure apps',
    icon: 'settings',
    pages: [
      {
        id: 'configuration',
        title: 'Configuration',
        summary: 'Load environment variables with @nestjs/config.',
        icon: 'settings',
        blocks: [
          { t: 'code', code: 'npm i @nestjs/config' },
          { t: 'code', code: `@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true })],
})
export class AppModule {}` },
          { t: 'p', text: 'Read values with ConfigService:' },
          { t: 'code', code: `constructor(private config: ConfigService) {}

const url = this.config.get<string>('DATABASE_URL');` },
        ],
      },
      {
        id: 'testing',
        title: 'Testing',
        summary: 'Unit and end-to-end tests with Jest.',
        icon: 'checkmark-circle',
        blocks: [
          { t: 'p', text: 'Nest projects ship with Jest. Use Test.createTestingModule to build an isolated module for each test.' },
          { t: 'code', code: `const moduleRef = await Test.createTestingModule({
  controllers: [CatsController],
  providers: [CatsService],
}).compile();

const controller = moduleRef.get(CatsController);` },
          { t: 'code', code: 'npm run test\nnpm run test:e2e' },
        ],
      },
    ],
  },
  {
    id: 'data',
    title: 'Data',
    subtitle: 'Work with data',
    icon: 'server',
    pages: [
      {
        id: 'database',
        title: 'Database (TypeORM)',
        summary: 'Connect to SQL databases with TypeORM.',
        icon: 'server',
        blocks: [
          { t: 'code', code: 'npm i @nestjs/typeorm typeorm pg' },
          { t: 'code', code: `TypeOrmModule.forRoot({
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'postgres',
  password: 'password',
  database: 'test',
  autoLoadEntities: true,
  synchronize: false,
})` },
          { t: 'p', text: 'Keep synchronize set to false in production and use migrations instead.' },
        ],
      },
      {
        id: 'mongo',
        title: 'MongoDB (Mongoose)',
        summary: 'Connect to MongoDB with @nestjs/mongoose.',
        icon: 'server',
        blocks: [
          { t: 'code', code: 'npm i @nestjs/mongoose mongoose' },
          { t: 'code', code: `@Module({
  imports: [MongooseModule.forRoot('mongodb://localhost/nest')],
})
export class AppModule {}` },
        ],
      },
    ],
  },
  {
    id: 'security',
    title: 'Security',
    subtitle: 'Keep your app secure',
    icon: 'shield-checkmark',
    pages: [
      {
        id: 'authentication',
        title: 'Authentication',
        summary: 'Issue and verify JWTs with @nestjs/jwt.',
        icon: 'shield-checkmark',
        blocks: [
          { t: 'code', code: 'npm i @nestjs/jwt' },
          { t: 'code', code: `const payload = { sub: user.id, username: user.username };
return { access_token: await this.jwtService.signAsync(payload) };` },
          { t: 'p', text: 'Verify the token inside a guard with jwtService.verifyAsync and attach the payload to the request.' },
        ],
      },
      {
        id: 'authorization',
        title: 'Authorization',
        summary: 'Role-based access with guards and metadata.',
        icon: 'shield-checkmark',
        blocks: [
          { t: 'code', code: `export const Roles = (...roles: string[]) => SetMetadata('roles', roles);` },
          { t: 'code', code: `const roles = this.reflector.get<string[]>('roles', context.getHandler());
if (!roles) return true;
const { user } = context.switchToHttp().getRequest();
return roles.includes(user.role);` },
        ],
      },
      {
        id: 'helmet-cors',
        title: 'Helmet and CORS',
        summary: 'Secure HTTP headers and cross-origin requests.',
        icon: 'shield-checkmark',
        blocks: [
          { t: 'code', code: 'npm i helmet' },
          { t: 'code', code: `app.use(helmet());
app.enableCors();` },
        ],
      },
      {
        id: 'rate-limiting',
        title: 'Rate limiting',
        summary: 'Protect endpoints with @nestjs/throttler.',
        icon: 'shield-checkmark',
        blocks: [
          { t: 'code', code: 'npm i @nestjs/throttler' },
          { t: 'code', code: `ThrottlerModule.forRoot([{ ttl: 60000, limit: 10 }])` },
          { t: 'p', text: 'This allows 10 requests per minute from the same client. Register ThrottlerGuard as a global guard to apply it everywhere.' },
        ],
      },
    ],
  },
  {
    id: 'http',
    title: 'HTTP',
    subtitle: 'Handle HTTP requests',
    icon: 'globe',
    pages: [
      {
        id: 'http-module',
        title: 'HTTP module',
        summary: 'Call external APIs with HttpService.',
        icon: 'globe',
        blocks: [
          { t: 'code', code: 'npm i @nestjs/axios axios' },
          { t: 'code', code: `const res = await firstValueFrom(
  this.httpService.get('https://api.example.com/cats'),
);
return res.data;` },
        ],
      },
      {
        id: 'file-upload',
        title: 'File upload',
        summary: 'Accept files with FileInterceptor and Multer.',
        icon: 'globe',
        blocks: [
          { t: 'code', code: `@Post('upload')
@UseInterceptors(FileInterceptor('file'))
uploadFile(@UploadedFile() file: Express.Multer.File) {
  console.log(file.originalname);
}` },
        ],
      },
    ],
  },
  {
    id: 'graphql',
    title: 'GraphQL',
    subtitle: 'Build GraphQL APIs',
    icon: 'git-network',
    pages: [
      {
        id: 'graphql-quick-start',
        title: 'GraphQL quick start',
        summary: 'Set up a code-first GraphQL API with Apollo.',
        icon: 'git-network',
        blocks: [
          { t: 'code', code: 'npm i @nestjs/graphql @nestjs/apollo @apollo/server graphql' },
          { t: 'code', code: `GraphQLModule.forRoot<ApolloDriverConfig>({
  driver: ApolloDriver,
  autoSchemaFile: true,
})` },
        ],
      },
      {
        id: 'resolvers',
        title: 'Resolvers',
        summary: 'Define queries and mutations.',
        icon: 'git-network',
        blocks: [
          { t: 'code', code: `@Resolver(() => Cat)
export class CatsResolver {
  constructor(private catsService: CatsService) {}

  @Query(() => [Cat])
  cats() {
    return this.catsService.findAll();
  }
}` },
        ],
      },
    ],
  },
  {
    id: 'websockets',
    title: 'WebSockets',
    subtitle: 'Real-time features',
    icon: 'wifi',
    pages: [
      {
        id: 'gateways',
        title: 'Gateways',
        summary: 'Real-time two-way communication with WebSocket gateways.',
        icon: 'wifi',
        blocks: [
          { t: 'code', code: 'npm i @nestjs/websockets @nestjs/platform-socket.io' },
          { t: 'code', code: `@WebSocketGateway()
export class EventsGateway {
  @SubscribeMessage('events')
  handleEvent(@MessageBody() data: string): string {
    return data;
  }
}` },
        ],
      },
    ],
  },
  {
    id: 'microservices',
    title: 'Microservices',
    subtitle: 'Distributed applications',
    icon: 'layers',
    pages: [
      {
        id: 'microservices-basics',
        title: 'Microservices basics',
        summary: 'Run a Nest app as a microservice over TCP.',
        icon: 'layers',
        blocks: [
          { t: 'code', code: 'npm i @nestjs/microservices' },
          { t: 'code', code: `const app = await NestFactory.createMicroservice<MicroserviceOptions>(
  AppModule,
  { transport: Transport.TCP },
);
await app.listen();` },
          { t: 'code', code: `@MessagePattern({ cmd: 'sum' })
sum(data: number[]): number {
  return data.reduce((a, b) => a + b, 0);
}` },
        ],
      },
    ],
  },
];

export const ALL_PAGES: DocPage[] = SECTIONS.flatMap((s) => s.pages);

export const getPage = (id: string) => ALL_PAGES.find((p) => p.id === id);
export const getSection = (id: string) => SECTIONS.find((s) => s.id === id);
export const sectionOf = (pageId: string) => SECTIONS.find((s) => s.pages.some((p) => p.id === pageId));

export const POPULAR_SEARCHES = ['Controllers', 'Modules', 'Providers', 'Guards', 'Pipes', 'GraphQL'];

export function searchPages(query: string): DocPage[] {
  const q = query.trim().toLowerCase();
  if (!q) return ALL_PAGES;
  return ALL_PAGES.filter((p) => {
    if (p.title.toLowerCase().includes(q) || p.summary.toLowerCase().includes(q)) return true;
    return p.blocks.some((b) => {
      if (b.t === 'list' || b.t === 'check') return b.items.some((i) => i.toLowerCase().includes(q));
      if (b.t === 'code') return b.code.toLowerCase().includes(q);
      return b.text.toLowerCase().includes(q);
    });
  });
}
