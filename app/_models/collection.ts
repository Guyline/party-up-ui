import _ from "lodash";
import { ApiClient, CollectionResponse, FullResult, QueryParams, ResourceResponse } from "../../services/clients/api";
import { Model, ModelId } from "./model";

export class Collection<Collectable extends Model> {
  protected slug: string;
  protected _values: Map<ModelId, Collectable> | undefined;

  constructor(slug: string) {
    this.slug = slug;
  }

  get route() {
    return this.slug;
  }

  get lastFetched(): Map<ModelId, Collectable> | undefined {
    return this._values;
  }

  /**
   * Fetch a page of results from data source
   * @param {QueryParams | undefined} params 
   * @returns
   */
  public async fetch(params?: QueryParams): Promise<{
    results: Map<ModelId, Collectable>,
    totalCount: number,
  }> {
    const response: CollectionResponse = await ApiClient.index(this.route, params);
    console.log(response);
    const data = response.data;
    const fetchedAt = new Date();

    const results: Map<ModelId, Collectable> = new Map<ModelId, Collectable>();
    data.forEach(async (resource: FullResult) => {
      const result: Collectable = new Object() as Collectable;
      const attributes = await Model.process(resource);
      _.assign(result, { ...attributes, fetchedAt });

      const resourceId = resource.id as ModelId;
      results.set(resourceId, result);
    });
    this._values = results;

    return {
      results: this._values,
      totalCount: response.totalCount,
    };
  }

  public async create(attributes: object): Promise<Collectable> {
    const response: ResourceResponse = await ApiClient.create(this.route, attributes);
    const fullResult: FullResult = response.data;
    return new Object(await Model.process<Collectable>(fullResult)) as Collectable;
  }

  public async save(): Promise<Map<ModelId, Collectable> | undefined> {
    if (this.lastFetched) {
      for (const entry of this.lastFetched) {
        const [_, resource] = entry;
        await resource.save();
      }
    }
    return this.lastFetched;
  }
}
