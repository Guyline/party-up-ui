import _, { isNull, isUndefined } from 'lodash';
import {
  ApiClient,
  FullResult,
  ResourceResponse,
} from '../../services/clients/api';
import { Collection } from './collection';

// class ModelIndexIterator<T extends Model> implements AsyncIterableIterator<Map<ModelId, T>> {
//   protected _ids: ModelId[] | undefined;
//   protected _nextPage: number | undefined;
//   protected _pageSize: number;
//   protected _pagesCount: number | undefined;

//   constructor(ids?: ModelId[], pageSize: number = 100) {
//     this._ids = ids;
//     this._nextPage = 1;           // Start on the first page
//     this._pageSize = pageSize;
//     this._pagesCount = ids ? Math.ceil(ids.length / pageSize) : undefined;
//   }

//   [Symbol.asyncIterator](): AsyncIterableIterator<Map<ModelId, T>> {
//     return this;
//   }

//   async next(): Promise<IteratorResult<Map<ModelId, T>, null>> {
//     if (this._nextPage == undefined) {
//       return Promise.resolve({ value: null, done: true });
//     }

//     const queryParams: QueryParams = {
//       page: this._nextPage,
//       per: this._pageSize,
//     }
//     if (this._ids) {
//       const offset = (this._nextPage - 1) * this._pageSize;
//       queryParams.filter = {
//         ids: _.slice(this._ids, offset, this._nextPage).join(','),
//       };
//     }

//     const results: Map<ModelId, T> = await Model.fetchPage(queryParams);
//     if (_.isEmpty(results)) {
//       this._nextPage = undefined;
//       return Promise.resolve({ value: null, done: true });
//     }

//     this._nextPage += 1;
//     return Promise.resolve({ value: results, done: false });
//   }
// }

/**
 * Representation of base data model
 */
export abstract class Model {
  protected static _readableSlug: string = '';

  public createdAt?: Date;
  public fetchedAt?: Date;
  public id?: string;
  public updatedAt?: Date;

  constructor(attributes: Partial<Model>) {
    this.createdAt = attributes.createdAt;
    this.fetchedAt = attributes.fetchedAt;
    this.id = attributes.id
    this.updatedAt = attributes.updatedAt;
  }

  get route(): string | undefined {
    return this.id ?
      `${this.readableSlug}/${this.id}` : // e.g. "models/:id" 
      undefined;
  }

  get readableSlug(): string {
    return Object.getPrototypeOf(this).constructor.readableSlug;
  }

  public async fetch(): Promise<this> {
    if (isUndefined(this.route)) {
      throw new Error('Unable to fetch a model without an ID');
    }

    const response = await ApiClient.show(this.route);
    const fetchedAt = new Date();

    const fullResult: FullResult | undefined = response?.data;
    if (isUndefined(fullResult)) {
      throw new Error('Result not found');
    }

    return _.assign((await Object.getPrototypeOf(this).constructor.process(fullResult)), { fetchedAt });
  }

  /**
   * Updates provided record on data source and applies response
   * @returns {Promise<T>}
   */
  public async update(): Promise<this> {
    if (isUndefined(this.route)) {
      throw new Error('Unable to update record without an ID');
    }

    const response: ResourceResponse = await ApiClient.update(this.route, await this.prepare());
    const fetchedAt = new Date();

    const fullResult: FullResult = response.data;

    return _.assign((await Object.getPrototypeOf(this).constructor.process(fullResult)), { fetchedAt });
  }

  public async save(): Promise<this> {
    if (isUndefined(this.id)) {
      return (new Collection<typeof this>(this.readableSlug)).create(this);
    }
    return this.update();
  }

  /**
   * Deletes specified record from data source
   * Returns boolean indicating whether deletion was successful
   * @returns {Promise<boolean>}
   */
  public async delete(): Promise<boolean> {
    if (isUndefined(this.route)) {
      throw new Error('Cannot delete model without an ID');
    }
    return await ApiClient.destroy(this.route);
  }

  public static async process<T extends Model>(resource: FullResult): Promise<Partial<T>> {
    const processedAttributes: any = {
      id: resource.id,
    };

    // Camel case all base attributes
    const attributes = resource.attributes;
    for (const key of Object.keys(attributes)) {
      const attributeName = _.camelCase(key) as keyof typeof processedAttributes;
      const attributeValue = attributes[key];
      processedAttributes[attributeName] = attributeValue;
    }

    // Add foreign key relationships
    const relationships = resource.relationships;
    for (const key of Object.keys(relationships)) {
      const relationshipId = relationships[key]?.data?.id;
      const relationshipIdName = `${key}Id` as keyof typeof processedAttributes;
      processedAttributes[relationshipIdName] = relationshipId;
    }

    return processedAttributes as Partial<T>;
  }

  public async prepare(): Promise<object> {
    const preparedAttributes: any = {};

    for (const attribute of Object.keys(this)) {
      const attributeName = _.snakeCase(attribute) as keyof typeof preparedAttributes;
      const attributeValue = this[attribute as keyof typeof this];
      preparedAttributes[attributeName] = attributeValue;
    }

    return preparedAttributes;
  }
}

export type ModelId = string;
export type ModelAttributes = {
  createdAt?: Date,
  fetchedAt?: Date,
  id?: ModelId,
  updatedAt?: Date,
};
