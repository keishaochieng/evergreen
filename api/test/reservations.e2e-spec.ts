import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createApp, registerUser } from './helpers';

describe('Listings and reservations (e2e)', () => {
  let app: INestApplication;
  let vendor: string;
  let buyer: string;
  let listingId: number;
  let reservationId: number;

  const http = () => request(app.getHttpServer());
  const as = (token: string) => ({ Authorization: 'Bearer ' + token });
  const stock = async () => (await http().get('/listings/' + listingId).expect(200)).body.quantity;

  beforeAll(async () => {
    app = await createApp();
    vendor = await registerUser(app, 'VENDOR');
    buyer = await registerUser(app, 'BUYER');
  });

  afterAll(async () => {
    await app.close();
  });

  it('anyone can browse listings without logging in', async () => {
    const res = await http().get('/listings').expect(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('needs a login (401) and the right role (403)', async () => {
    await http().post('/reservations').send({ listingId: 1, quantity: 1 }).expect(401);
    await http()
      .post('/listings')
      .set(as(buyer))
      .send({ title: 'Nope', category: 'Fruits', type: 'COMPOST', quantity: 1, unit: 'kg', price: 0, area: 'Kisumu' })
      .expect(403);
    await http().get('/admin/listings').set(as(buyer)).expect(403);
  });

  it('refuses edible food without a best-before date', async () => {
    await http()
      .post('/listings')
      .set(as(vendor))
      .send({ title: 'No date', category: 'Fruits', type: 'EDIBLE', quantity: 5, unit: 'kg', price: 20, area: 'Kisumu' })
      .expect(400);
  });

  it('vendor posts a listing', async () => {
    const res = await http()
      .post('/listings')
      .set(as(vendor))
      .send({
        title: 'E2E mangoes',
        category: 'Fruits',
        type: 'EDIBLE',
        quantity: 5,
        unit: 'kg',
        price: 30,
        bestBefore: new Date(Date.now() + 3 * 86400000).toISOString(),
        area: 'Kisumu',
      })
      .expect(201);
    listingId = res.body.id;
    expect(listingId).toBeDefined();
  });

  it('reserving takes stock, and over-reserving is refused with 409', async () => {
    const res = await http().post('/reservations').set(as(buyer)).send({ listingId, quantity: 2 }).expect(201);
    reservationId = res.body.id;
    expect(await stock()).toBe(3);
    await http().post('/reservations').set(as(buyer)).send({ listingId, quantity: 10 }).expect(409);
  });

  it('cancelling puts the stock back', async () => {
    await http().patch('/reservations/' + reservationId).set(as(buyer)).send({ status: 'CANCELLED' }).expect(200);
    expect(await stock()).toBe(5);
  });

  it('full flow: reserve, confirm, collect, rate once', async () => {
    const res = await http().post('/reservations').set(as(buyer)).send({ listingId, quantity: 2 }).expect(201);
    reservationId = res.body.id;

    await http().patch('/reservations/' + reservationId).set(as(buyer)).send({ status: 'COLLECTED' }).expect(400);
    await http().post('/reservations/' + reservationId + '/rating').set(as(buyer)).send({ stars: 5 }).expect(400);

    await http().patch('/reservations/' + reservationId).set(as(vendor)).send({ status: 'CONFIRMED' }).expect(200);
    await http().patch('/reservations/' + reservationId).set(as(vendor)).send({ status: 'COLLECTED' }).expect(200);

    await http().post('/reservations/' + reservationId + '/rating').set(as(buyer)).send({ stars: 5 }).expect(201);
    await http().post('/reservations/' + reservationId + '/rating').set(as(buyer)).send({ stars: 4 }).expect(409);

    const listing = await http().get('/listings/' + listingId).expect(200);
    expect(listing.body.vendorRating.count).toBeGreaterThanOrEqual(1);
  });

  it('another vendor cannot edit this listing', async () => {
    const other = await registerUser(app, 'VENDOR');
    await http().patch('/listings/' + listingId).set(as(other)).send({ title: 'Hijacked' }).expect(403);
  });

  it('admin can remove a listing, and it disappears', async () => {
    const login = await http()
      .post('/auth/login')
      .send({ email: 'admin@evergreen.test', password: 'Password123!' })
      .expect(201);
    const admin = login.body.token;
    await http().get('/admin/reservations').set(as(admin)).expect(200);
    await http().delete('/listings/' + listingId).set(as(admin)).expect(200);
    await http().get('/listings/' + listingId).expect(404);
  });
});
