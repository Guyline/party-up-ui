import { Collection } from "./collection";
import { Model } from "./model";

export class Association<O extends Model, C extends Model> extends Collection<C> {
  protected _owner: O;

  constructor(owner: O, collectableSlug: string) {
    super(collectableSlug);
    this._owner = owner;
  }

  get owner(): O {
    return this._owner;
  }

  get ownerRoute(): string {
    return this.owner.route || '';
  }

  get collectableRoute(): string {
    return this.slug;
  }

  get route(): string {
    return `${this.ownerRoute}/${this.collectableRoute}`;
  }
}