import { handle, parseId } from '../../shared/utils/http.js';
import * as service from './providers.service.js';

export const list = handle(() => service.listProviders());

export const get = handle((req) => service.getProvider(parseId(req.params.id, 'Provider')));
export const create = handle((req) =>  service.createProvider(req.body));