import { Expansion } from "./playable/expansion";
import { Game } from "./playable/game";
import { Model } from "./model";
import { Version } from "./version";

/**
 * Representation of specific instance of a playable (game/expansion/etc.)
 */
export class Copy extends Model {
  public static readableSlug: string = 'copies';

  public askingCurrency?: string;
  public askingPrice?: number;
  public condition?: string;
  public holderId?: string;
  public isBorrowable: boolean = false;
  public isPlayable: boolean = false;
  public isPurchaseable: boolean = false;
  public isRentable: boolean = false;

  protected playable?: Game | Expansion;
  public playableId?: string;
  public playableName?: string;
  public playableType?: string;

  protected version?: Version;
  public versionId?: string;
  public versionName?: string;

  constructor(attributes: Partial<Copy>, playable?: Game | Expansion, version?: Version) {
    super(attributes);

    this.askingCurrency = attributes.askingCurrency;
    this.askingPrice = attributes.askingPrice;
    this.condition = attributes.condition;
    this.holderId = attributes.holderId;
    this.isBorrowable = attributes.isBorrowable || false;
    this.isPlayable = attributes.isPlayable || false;
    this.isPurchaseable = attributes.isPurchaseable || false;
    this.isRentable = attributes.isRentable || false;
    this.playableName = attributes.playableName;
    this.playableId = attributes.playableId;
    this.playableType = attributes.playableType;
    this.versionName = attributes.versionName || 'Unknown';
    this.versionId = attributes.versionId;

    if (playable) {
      this.playable = playable;
    }

    if (version) {
      this.version = version;
    }
  }
}
