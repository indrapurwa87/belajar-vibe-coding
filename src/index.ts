import { Elysia, t } from 'elysia';
import { cors } from '@elysiajs/cors';
import { db } from './db';
import { users } from './db/schema';

const app = new Elysia()
  .use(cors())
  .get('/', () => {
    return {
      status: 'success',
      message: 'Hello Elysia!',
    };
  })
  .get('/users', async () => {
    try {
      const allUsers = await db.select().from(users);
      return {
        status: 'success',
        data: allUsers,
      };
    } catch (error) {
      console.error(error);
      return {
        status: 'error',
        message: 'Failed to fetch users',
      };
    }
  })
  .post('/users', async ({ body, set }) => {
    try {
      const result = await db.insert(users).values({
        name: body.name,
        email: body.email,
      });
      
      set.status = 201;
      return {
        status: 'success',
        message: 'User created successfully',
        data: {
          id: result[0].insertId,
          name: body.name,
          email: body.email,
        },
      };
    } catch (error: any) {
      console.error(error);
      if (error.code === 'ER_DUP_ENTRY') {
        set.status = 400;
        return {
          status: 'error',
          message: 'Email already exists',
        };
      }
      set.status = 500;
      return {
        status: 'error',
        message: 'Failed to create user',
      };
    }
  }, {
    body: t.Object({
      name: t.String({ minLength: 1 }),
      email: t.String({ format: 'email' }),
    }),
  })
  .listen(process.env.PORT || 3000);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
