import { Copy } from "./copy";
import { Expansion } from "./playable/expansion";
import { Game } from "./playable/game";
import { Model, ModelAttributes, ModelId } from "./model";
import { Association } from "./association";

/**
 * Represents a version of a playable with a specific release date, publisher, etc.
 */
export class Version extends Model {
  public static readableSlug: string = 'versions';

  public readonly copies: Association<Version, Copy>;

  public bggId: number;
  public name: string;

  protected _playable?: Game | Expansion;
  public playableId: string;
  public playableName: string;
  public playableType: string;

  constructor(attributes: VersionAttributes, playable?: Game | Expansion) {
    super(attributes);

    this.copies = new Association<Version, Copy>(this);

    this.bggId = attributes.bggId;
    this.name = attributes.name;
    this.playableId = attributes.playableId;
    this.playableName = attributes.playableName;
    this.playableType = attributes.playableType;

    if (playable) {
      this.playable = playable;
    }
  }

  get playable(): Game | Expansion | undefined {
    return this._playable;
  }

  set playable(playable: Game | Expansion) {
    this.playable = playable;
    playable.addVersion(this);
  }
}

export type VersionRequiredAttributes = (
  'bggId' |
  'name' |
  'playableId' |
  'playableName' |
  'playableType'
);
export type VersionAttributes = ModelAttributes &
  Partial<Version> &
  Required<Pick<Version, VersionRequiredAttributes>>;
