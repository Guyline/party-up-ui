import {
  JWTPayload,
  jwtVerify,
} from "jose";
import _, { filter, isObjectLike, isString, isUndefined } from "lodash";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { get as getSession } from "../../app/lib/session";

/**
 * Class for performing interactions with remote data API source
 */
export class ApiClient {
  protected static apiUrlBase: string = process.env.API_URL || '';
  protected static apiKey: string | undefined = process.env.API_KEY;

  protected static _token: string;

  protected static async getToken(): Promise<string> {
    if (ApiClient._token) {
      return ApiClient._token;
    }

    // Fetch token from session if possible
    const session = await getSession();
    const accessToken = session?.token;

    if (accessToken) {
      ApiClient._token = accessToken;
      return ApiClient._token;
    }

    // No session token found, generate client credentials grant
    const path = 'oauth/token';
    const requestUrl = ApiClient.getRequestUrl(path);
    const options = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'pragma': 'no-cache',
        'cache-control': 'no-cache',
      },
      body: new URLSearchParams({
        'client_id': process.env.API_CLIENT_ID || '',
        'client_secret': process.env.API_CLIENT_SECRET || '',
        'grant_type': 'client_credentials',
      }),
    }

    const request = new Request(requestUrl, options);
    const response = await fetch(request);
    const json: CredentialsAttributes = await response.json();

    console.log(json);

    const token = json['access_token'];
    const secret = new TextEncoder().encode(process.env.JWT_SECRET || '');
    const { payload, protectedHeader } = await jwtVerify(token, secret);
    if (payload) {
      ApiClient._token = token;
    }

    return ApiClient._token;
  }

  protected static getRequestUrl(path: string, query?: QueryParams): string {
    let url = new URL(path, this.apiUrlBase).toString();

    return query
      ? url + '?' + this.getQueryParamString(query)
      : url;
  }

  protected static getQueryParamString(query: QueryParams): string {
    const convert = (node: object, nested: boolean = false): object => {
      let result: Record<string, any> = {};
      for (let [key, value] of Object.entries(node)) {
        const newKey: string = nested
          ? '[' + key + ']'
          : key;

        if (!isObjectLike(value)) {
          result[newKey] = value;
          continue;
        }

        for (const [convertedKey, convertedValue] of Object.entries(convert(value, true))) {
          result[newKey + convertedKey] = convertedValue;
        }
      }
      return result;
    }

    return Object.entries(convert(query))
      .map(
        ([key, value]): string => {
          return key + '=' + value;
        }
      ).join('&');
  }

  /**
   * Fetch a page of results from JSON #index endpoint
   * @param {string} path 
   * @param {QueryParams | undefined} query 
   * @returns {Promise<CollectionResponse>}
   */
  static async index(path: string, query?: QueryParams): Promise<CollectionResponse> {
    const requestUrl: string = ApiClient.getRequestUrl(path, query);

    const options = {
      headers: await this.getRequestHeaders(),
      method: 'GET',
    };
    const request = new Request(requestUrl, options);
    console.log("Index request: ", request);
    const response = await fetch(request);
    const json: Required<CollectionResponse> = await response.json();

    const data = json.data.map((resource: Required<FullResult>) => {
      return new FullResult(resource);
    });
    const links = new LinkSet(json.links);
    const totalCount = json.totalCount;

    return new CollectionResponse({ data, links, totalCount });
  }

  /**
   * Fetch resource from JSON #show endpoint
   * @param {string} path
   * @returns {Promise<ResourceResponse>}
   */
  static async show(path: string): Promise<ResourceResponse> {
    const requestUrl: string = ApiClient.getRequestUrl(path);

    const options = {
      headers: await this.getRequestHeaders(),
      method: 'GET'
    };
    const request = new Request(requestUrl, options);
    const response = await fetch(request);
    const json: Required<ResourceResponse> = await response.json();

    const data = new FullResult(json.data);

    return new ResourceResponse({ data });
  }

  static async create(path: string, body: object): Promise<ResourceResponse> {
    const requestUrl = ApiClient.getRequestUrl(path);

    const options = {
      body: JSON.stringify(body),
      headers: await this.getRequestHeaders(),
      method: 'POST',
    };
    const request = new Request(requestUrl, options);
    const response = await fetch(request);
    const json: Required<ResourceResponse> = await response.json();

    const data = new FullResult(json.data);

    return new ResourceResponse({ data });
  }

  /**
   * Update resource with JSON #update endpoint
   * @param {string} path 
   * @param {object} body 
   * @returns {Promise<ResourceResponse>}
   */
  static async update(path: string, body: object): Promise<ResourceResponse> {
    const requestUrl: string = ApiClient.getRequestUrl(path);

    const options = {
      body: JSON.stringify(body),
      headers: await this.getRequestHeaders(),
      method: 'PATCH',
    };
    const request = new Request(requestUrl, options);
    const response = await fetch(request);
    const json: Required<ResourceResponse> = await response.json();

    const data = new FullResult(json.data);

    return new ResourceResponse({ data });
  }

  static async destroy(path: string): Promise<boolean> {
    const requestUrl: string = ApiClient.getRequestUrl(path);
    const options = {
      headers: await this.getRequestHeaders(),
      method: 'DELETE',
    };

    const request = new Request(requestUrl, options);
    const response = await fetch(request);

    const httpNoContent = 204;
    return response.status == httpNoContent;
  }

  static async getRequestHeaders(): Promise<BaseRequestHeaders> {
    return {
      'Authorization': `Bearer ${await this.getToken()}`,
      'cache-control': 'no-cache',
      'pragma': 'no-cache',
    };
  }

  static async forwardOauthCallback(request: NextRequest, provider: string): Promise<CredentialsAttributes> {
    const formData: FormData = await request.formData();
    const body: { [index: string]: string } = {};
    formData.forEach((value: FormDataEntryValue, key: string) => {
      body[key] = value as string;
    })

    const route = ApiClient.getProviderRoute(provider);
    if (!route) {
      throw new Error('Unknown provider');
    }
    const url = ApiClient.getRequestUrl(route);

    const response = await fetch(
      url,
      {
        ...request,
        body: new URLSearchParams(body),
        headers: {
          ...(await ApiClient.getRequestHeaders()),
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        method: 'POST',
      },
    );
    console.log(response);
    return await response.json() as CredentialsAttributes;
  }

  protected static getProviderRoute(provider: string): string | undefined {
    const providerRoutes: { [index: string]: string } = {
      'google': `/v1/oauth/google/callback`,
    };
    return providerRoutes[provider];
  }
}

export type PaginationParams = {
  order?: string;
  page?: number;
  per?: number;
  sort?: string;
};

export enum FilterOperator {
  Equal = 'eq',
  GreaterThan = 'gt',
  GreaterThanEqual = 'gte',
  LessThan = 'lt',
  LessThanEqual = 'lte',
  NotEqual = 'neq',
};

type FilterAttributes = Record<
  string,
  Partial<
    Record<
      FilterOperator,
      string
    >
  >
>;

export type FilterParams = {
  filter?: FilterAttributes
}

export type QueryParams = PaginationParams & FilterParams;

type BaseRequestHeaders = {
  'Authorization': string,
  'cache-control'?: string,
  'pragma'?: string,
}

type BaseResultAttributes = {
  id: string,
  type: string,
}

class BaseResult {
  protected _id: string;
  protected _type: string;

  constructor(attributes: BaseResultAttributes) {
    this._id = attributes.id;
    this._type = attributes.type;
  }

  get id(): string {
    return this._id;
  }

  get type(): string {
    return this._type;
  }
}

type AttributeName = string;
type AttributeValue = string | number | boolean | object | undefined;
type ResultAttributes = {
  [attribute: AttributeName]: AttributeValue;
}

type RelationshipName = string;
type ResultRelationships = {
  [name: RelationshipName]: {
    data: BaseResultAttributes;
  }
}

type FullResultAttributes = BaseResultAttributes & {
  attributes: ResultAttributes;
  relationships: ResultRelationships;
}

export class FullResult extends BaseResult {
  protected _attributes: ResultAttributes;
  protected _relationships: ResultRelationships;

  constructor(attributes: FullResultAttributes) {
    super(attributes);

    this._attributes = attributes.attributes;
    this._relationships = attributes.relationships;
  }

  get attributes(): ResultAttributes {
    return this._attributes;
  }

  get relationships(): ResultRelationships {
    return this._relationships;
  }
}

class LinkSet {
  protected _first: string;
  protected _last: string;
  protected _next?: string;
  protected _prev?: string;

  constructor(attributes: Partial<LinkSet> & Required<Pick<LinkSet, 'first' | 'last'>>) {
    this._first = attributes.first;
    this._last = attributes.last;
    this._next = attributes.next;
    this._prev = attributes.prev;
  }

  get first(): string {
    return this._first;
  }

  get last(): string {
    return this._last;
  }

  get next(): string | undefined {
    return this._next;
  }

  get prev(): string | undefined {
    return this._prev;
  }
}

/**
 * Representation of collection data returned from data source
 */
export class CollectionResponse {
  protected _data: FullResult[];
  protected _links: LinkSet;
  protected _totalCount: number;

  constructor(attributes: Required<Pick<CollectionResponse, 'data' | 'links' | 'totalCount'>>) {
    this._data = attributes.data;
    this._links = attributes.links;
    this._totalCount = attributes.totalCount;
  }

  get data(): FullResult[] {
    return this._data;
  }

  get links(): LinkSet {
    return this._links;
  }

  get totalCount(): number {
    return this._totalCount;
  }
}

/**
 * Representation of resource data returned from data source
 */
export class ResourceResponse {
  protected _data: FullResult;

  constructor(attributes: Required<Pick<ResourceResponse, 'data'>>) {
    this._data = attributes.data;
  }

  get data(): FullResult {
    return this._data;
  }
}

export type CredentialsAttributes = {
  'access_token': string,
  'created_at': number,
  'expires_in': number | undefined,
  'token_type': string,
};

export type AccessTokenAttributes = JWTPayload & {
  user?: {
    email: string,
    id: string,
  }
}
