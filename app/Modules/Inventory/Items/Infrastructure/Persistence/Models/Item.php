<?php

namespace App\Modules\Inventory\Items\Infrastructure\Persistence\Models;

use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\Models\Concerns\LogsActivity;
use Spatie\Activitylog\Support\LogOptions;
use Spatie\Image\Enums\Fit;
use Spatie\MediaLibrary\HasMedia;
use Spatie\MediaLibrary\InteractsWithMedia;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

class Item extends Model implements HasMedia
{
    use HasUlids;
    use InteractsWithMedia;
    use LogsActivity;
    use SoftDeletes;

    protected $fillable = ['sku', 'name', 'base_unit_id', 'is_active', 'category_id', 'brand_id'];

    protected $hidden = ['media'];

    public function registerMediaCollections(): void
    {
        $this->addMediaCollection('item-image')->useDisk('local')->singleFile()
            ->acceptsMimeTypes(['image/jpeg', 'image/png', 'image/webp']);
    }

    public function registerMediaConversions(?Media $media = null): void
    {
        $this->addMediaConversion('catalog')->performOnCollections('item-image')
            ->fit(Fit::Max, 640, 640)->format('webp')->quality(80)
            ->nonOptimized()->nonQueued();
    }

    public function imageUrl(): ?string
    {
        if ($this->trashed()) {
            return null;
        }
        $image = $this->getFirstMedia('item-image');

        return $image === null ? null : route('inventory.items.image', ['id' => $this->id, 'mediaId' => $image->id]);
    }

    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }

    public function units(): HasMany
    {
        return $this->hasMany(ItemUnit::class);
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(ItemCategory::class)->withTrashed();
    }

    public function brand(): BelongsTo
    {
        return $this->belongsTo(ItemBrand::class)->withTrashed();
    }

    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->useLogName('inventory.items')
            ->logOnly(['sku', 'name', 'base_unit_id', 'is_active', 'category_id', 'brand_id', 'deleted_at'])
            ->logOnlyDirty()
            ->dontLogEmptyChanges();
    }
}
