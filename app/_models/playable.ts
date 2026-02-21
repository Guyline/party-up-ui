import { Copy } from "./copy";
import { Expansion } from "./playable/expansion";
import { Model, ModelAttributes, ModelId } from "./model";
import { Version } from "./version";

/**
 * Represents a product (e.g. game/expansion/etc.) that can be played
 */
export abstract class Playable extends Model {
  protected _copies: Map<ModelId, Copy> = new Map<ModelId, Copy>();
  protected _expansions: Map<ModelId, Expansion> = new Map<ModelId, Expansion>();
  protected _versions: Map<ModelId, Version> = new Map<ModelId, Version>();

  protected _bggId: number;
  protected _imageUrl?: string;
  protected _name: string;
  protected _thumbnailUrl?: string;

  /**
   * Playable constructor
   * @param attributes
   */
  constructor(attributes: PlayableAttributes) {
    super(attributes);

    this._bggId = attributes.bggId;
    this._imageUrl = attributes.imageUrl;
    this._name = attributes.name;
    this._thumbnailUrl = attributes.thumbnailUrl;
  }

  get bggId(): number {
    return this._bggId;
  }

  get imageUrl(): string | undefined {
    return this._imageUrl;
  }

  get name(): string {
    return this._name;
  }

  get thumbnailUrl(): string | undefined {
    return this._thumbnailUrl;
  }

  get copies(): Copy[] {
    return Array.from(this._copies.values());
  }

  /**
   * Add copy to playable copies
   * Also sets playable as copy's playable
   * @param {Expansion} expansion 
   * @returns {Expansion[]}
   */
  public addCopy(copy: Copy): Copy[] {
    const copyId = copy.id as ModelId;
    if (!this._copies.has(copyId)) {
      this._copies.set(copyId, copy);
      copy.playable = this;
    }

    return this.copies;
  }

  get expansions(): Expansion[] {
    return Array.from(this._expansions.values());
  }

  /**
   * Add expansion to playable expansions
   * Also adds playable to expansion's expandables
   * @param {Expansion} expansion 
   * @returns {Expansion[]}
   */
  public addExpansion(expansion: Expansion): Expansion[] {
    const expansionId = expansion.id as ModelId;
    if (!this._expansions.has(expansionId)) {
      this._expansions.set(expansionId, expansion);
      expansion.addExpandable(this);
    }

    return this.expansions;
  }

  /**
   * Removes expansion from record's expansions
   * Also removes record from expansion's expandables
   * @param {Expansion} expansion 
   * @returns {Expansion[]}
   */
  public removeExpansion(expansion: Expansion): Expansion[] {
    const expansionId = expansion.id as ModelId;
    if (this._expansions.has(expansionId)) {
      this._expansions.delete(expansionId);
      expansion.removeExpandable(this);
    }

    return this.expansions;
  }

  get versions(): Version[] {
    return Array.from(this._versions.values());
  }

  /**
   * Adds version to record's versions
   * @param {Version} version 
   * @returns {Version[]}
   */
  public addVersion(version: Version): Version[] {
    const versionId = version.id as ModelId;
    if (!this._versions.has(versionId)) {
      this._versions.set(versionId, version);
      version.playable = this;
    }

    return this.versions;
  }

  public async save<T extends Model>(this: T): Promise<T> {
    super.save();

    await this.constructor.prototype.saveMany((this as unknown as Playable)._copies);
    return this;
  }
}

export type PlayableRequiredAttributes = (
  'bggId' |
  'name'
);
export type PlayableAttributes = ModelAttributes &
  Partial<Playable> &
  Required<Pick<Playable, PlayableRequiredAttributes>>;
