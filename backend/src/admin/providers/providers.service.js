import bcrypt from 'bcryptjs';
import { AppError } from '../../shared/middleware/error.middleware.js';
import * as repo from './providers.repository.js';

const SALT_ROUNDS = 12;

export async function createProvider({
  organization_name,
  email,
  password,
}) {
  const existing = await repo.findProviderByEmail(email);

  if (existing) {
    throw new AppError(
      'A provider with this email already exists.',
      409
    );
  }

  const password_hash = await bcrypt.hash(password, SALT_ROUNDS);

  try {
    return await repo.createProvider({
      organization_name,
      email,
      password_hash,
    });
  } catch (error) {
    // Handle concurrent duplicate registrations
    if (
      error.code === '23505' &&
      error.constraint === 'providers_email_key'
    ) {
      throw new AppError(
        'A provider with this email already exists.',
        409
      );
    }

    throw error;
  }
}

function shapeProvider(p) {
  const transport = p.routes > 0 || p.buses > 0;
  const kinds = [...(p.categories || []), ...(transport ? ['Transportation'] : [])];
  return {
    ...p,
    code: `PRV-${String(p.provider_id).padStart(3, '0')}`,
    category: kinds.length ? kinds.join(', ') : 'No services yet',
    is_transport: transport,
    has_services: p.services > 0,
    jobs: p.completed + p.trips_done,
    on_time_rate: p.completed ? Math.round((p.on_time / p.completed) * 100) : null,
    status: p.active_services > 0 || p.routes > 0 ? 'active' : 'inactive',
  };
}

export async function listProviders() {
  const rows = await repo.listProviderStats();
  const providers = rows.map(shapeProvider);
  const ratingSum = rows.reduce((s, p) => s + (p.rating || 0) * p.ratings, 0);
  const ratingCount = rows.reduce((s, p) => s + p.ratings, 0);
  const completed = rows.reduce((s, p) => s + p.completed, 0);
  const onTime = rows.reduce((s, p) => s + p.on_time, 0);
  return {
    providers,
    summary: {
      total: providers.length,
      active: providers.filter((p) => p.status === 'active').length,
      rating: ratingCount ? Math.round((ratingSum / ratingCount) * 10) / 10 : null,
      ratings: ratingCount,
      on_time_rate: completed ? Math.round((onTime / completed) * 100) : null,
    },
  };
}

export async function getProvider(id) {
  const stats = await repo.findProviderStats(id);
  if (!stats) throw new AppError('Provider not found.', 404);
  const [services, bookings, routes, completedThisMonth] = await Promise.all([
    repo.listProviderServices(id),
    repo.listRecentProviderBookings(id),
    repo.listProviderRoutes(id),
    repo.countCompletedThisMonth(id),
  ]);
  return {
    provider: { ...shapeProvider(stats), completed_this_month: completedThisMonth },
    services,
    bookings,
    routes,
  };
}
