'use client';

import {Check, Pencil, Plus, Tag, Trash2, X} from 'lucide-react';
import {useState} from 'react';
import {formatMessage, type LocaleDictionary} from '@/lib/i18n';
import {
  CATEGORY_COLORS,
  getCategoryBreakdown,
  getCategoryColorToken,
} from '@/lib/planner';
import type {Category, CategoryColorId, TaskBlock} from '@/lib/types';

interface CategoryManagerProps {
  categories: Category[];
  tasks: TaskBlock[];
  dict: LocaleDictionary;
  onSaveCategory: (input: {
    id?: string;
    name: string;
    colorId: CategoryColorId;
  }) => {errorCode?: 'required' | 'duplicate'};
  onDeleteCategory: (
    categoryId: string
  ) => {errorCode?: 'last_category'};
}

export function CategoryManager({
  categories,
  tasks,
  dict,
  onSaveCategory,
  onDeleteCategory,
}: CategoryManagerProps) {
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [name, setName] = useState('');
  const [colorId, setColorId] = useState<CategoryColorId>('teal');
  const [formError, setFormError] = useState<string | undefined>(undefined);
  const [listError, setListError] = useState<string | undefined>(undefined);

  const breakdown = getCategoryBreakdown(tasks, categories);

  function openCreate() {
    setEditingId(undefined);
    setName('');
    setColorId('teal');
    setFormError(undefined);
    setListError(undefined);
    setEditorOpen(true);
  }

  function openEdit(cat: Category) {
    setEditingId(cat.id);
    setName(cat.name);
    setColorId(cat.colorId);
    setFormError(undefined);
    setListError(undefined);
    setEditorOpen(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = onSaveCategory({id: editingId, name, colorId});
    if (res.errorCode === 'required') {
      setFormError(dict.categories.errorRequired);
      return;
    }
    if (res.errorCode === 'duplicate') {
      setFormError(dict.categories.errorDuplicate);
      return;
    }
    setEditorOpen(false);
  }

  function handleDelete(cat: Category) {
    const res = onDeleteCategory(cat.id);
    if (res.errorCode === 'last_category') {
      setListError(dict.categories.errorLastCategory);
    } else {
      setListError(undefined);
    }
  }

  return (
    <section
      aria-label={dict.categories.title}
      className="px-4 pt-4 pb-24 space-y-4"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-[var(--md-on-surface)]">
            {dict.categories.title}
          </h2>
          <p className="text-xs text-[var(--md-on-surface-variant)]">
            {dict.categories.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[var(--md-primary)] px-4 py-2 text-xs font-semibold text-[var(--md-on-primary)] whitespace-nowrap shrink-0 transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-[var(--md-primary)]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{dict.categories.newCategory}</span>
        </button>
      </div>

      {listError && (
        <div
          role="alert"
          className="rounded-2xl bg-[var(--md-error-container)] px-4 py-3 text-xs font-medium text-[var(--md-on-error-container)]"
        >
          {listError}
        </div>
      )}

      <div className="space-y-2.5">
        {breakdown.map(({category, totalHours, taskCount}) => {
          const token = getCategoryColorToken(category.colorId);
          return (
            <div
              key={category.id}
              className="flex items-center justify-between gap-3 rounded-[20px] bg-[var(--md-surface-container-low)] p-3 border border-[var(--md-outline-variant)]/40"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${token.containerClass} ${token.onContainerClass}`}
                >
                  <Tag className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-semibold text-[var(--md-on-surface)] truncate">
                    {category.name}
                  </p>
                  <p className="text-xs text-[var(--md-on-surface-variant)] font-mono-tabular">
                    {formatMessage(dict.categories.blocksCount, {
                      count: taskCount,
                      unit:
                        taskCount === 1
                          ? dict.categories.blockSingular
                          : dict.categories.blockPlural,
                      hours: totalHours,
                    })}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => openEdit(category)}
                  aria-label={formatMessage(dict.categories.editAria, {
                    name: category.name,
                  })}
                  className="flex h-11 w-11 items-center justify-center rounded-full text-[var(--md-on-surface-variant)] transition-colors hover:bg-[var(--md-surface-container-high)] focus-visible:outline-2 focus-visible:outline-[var(--md-primary)]"
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(category)}
                  aria-label={formatMessage(dict.categories.deleteAria, {
                    name: category.name,
                  })}
                  className="flex h-11 w-11 items-center justify-center rounded-full text-[var(--md-error)] transition-colors hover:bg-[var(--md-error-container)]/50 focus-visible:outline-2 focus-visible:outline-[var(--md-error)]"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {editorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-[2px]"
          onClick={() => setEditorOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="category-sheet-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[460px] rounded-t-[28px] bg-[var(--md-surface-container-low)] px-5 pt-3 pb-7 shadow-xl"
          >
            <div
              aria-hidden="true"
              className="mx-auto mb-3 h-1 w-9 rounded-full bg-[var(--md-outline-variant)]"
            />

            <div className="flex items-center justify-between gap-2 pb-4">
              <h3
                id="category-sheet-title"
                className="text-lg font-bold text-[var(--md-on-surface)]"
              >
                {editingId
                  ? dict.categories.editCategory
                  : dict.categories.newCategory}
              </h3>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                aria-label={dict.categories.closeEditor}
                className="flex h-11 w-11 items-center justify-center rounded-full text-[var(--md-on-surface-variant)] hover:bg-[var(--md-surface-container-high)]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="category-name-input"
                  className={`mb-1.5 block text-xs font-semibold ${
                    formError
                      ? 'text-[var(--md-error)]'
                      : 'text-[var(--md-on-surface-variant)]'
                  }`}
                >
                  {dict.categories.nameLabel}
                </label>
                <input
                  id="category-name-input"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (formError) setFormError(undefined);
                  }}
                  placeholder={dict.categories.namePlaceholder}
                  maxLength={32}
                  autoFocus
                  aria-invalid={Boolean(formError)}
                  className={`h-12 w-full rounded-2xl bg-[var(--md-surface)] px-4 text-sm text-[var(--md-on-surface)] placeholder:text-[var(--md-on-surface-variant)]/60 focus:outline-none ${
                    formError
                      ? 'border-2 border-[var(--md-error)] ring-2 ring-[var(--md-error)]/20'
                      : 'border border-[var(--md-outline)] focus:border-[var(--md-primary)]'
                  }`}
                />
                {formError && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-[var(--md-error)]">
                    {formError}
                  </p>
                )}
              </div>

              <div>
                <span className="mb-2 block text-xs font-semibold text-[var(--md-on-surface-variant)]">
                  {dict.categories.colorLabel}
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {CATEGORY_COLORS.map((swatch) => {
                    const selected = colorId === swatch.id;
                    const colorName = dict.colors[swatch.id];
                    return (
                      <button
                        key={swatch.id}
                        type="button"
                        onClick={() => setColorId(swatch.id)}
                        aria-label={colorName}
                        aria-pressed={selected}
                        className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl px-2 py-2 text-xs font-semibold transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-[var(--md-primary)] ${
                          swatch.containerClass
                        } ${swatch.onContainerClass} ${
                          selected
                            ? 'ring-2 ring-[var(--md-primary)] ring-offset-2 ring-offset-[var(--md-surface-container-low)]'
                            : ''
                        }`}
                      >
                        {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                        <span>{colorName}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="min-h-[44px] rounded-full px-5 text-sm font-semibold text-[var(--md-primary)] hover:bg-[var(--md-primary-container)]/30"
                >
                  {dict.categories.cancel}
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] rounded-full bg-[var(--md-primary)] px-6 text-sm font-semibold text-[var(--md-on-primary)] transition-transform active:scale-95"
                >
                  {dict.categories.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
