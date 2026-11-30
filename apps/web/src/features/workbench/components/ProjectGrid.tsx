import { useMemo, useState } from 'react';
import { IconSearch, Segmented } from '@huecraft/design-system';
import { t } from '../../../i18n';
import type { Workbench } from '../useWorkbench';

type ProjectSort = 'newest' | 'oldest' | 'name';
const SORT_KEY = 'huecraft:project-sort';

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

const dateFmt = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });

function readSort(): ProjectSort {
  try {
    const v = localStorage.getItem(SORT_KEY);
    if (v === 'newest' || v === 'oldest' || v === 'name') return v;
  } catch {
    /* storage unavailable */
  }
  return 'newest';
}

export function ProjectGrid({
  wb,
  onOpened,
  showTitle = true,
}: {
  wb: Workbench;
  onOpened?: () => void;
  showTitle?: boolean;
}) {
  const [query, setQuery] = useState('');
  const [sort, setSortState] = useState<ProjectSort>(readSort);
  const setSort = (v: ProjectSort) => {
    setSortState(v);
    try {
      localStorage.setItem(SORT_KEY, v);
    } catch {
      /* storage unavailable */
    }
  };

  const items = useMemo(() => {
    const q = fold(query.trim());
    const list = q ? wb.recent.filter((r) => fold(r.project.name).includes(q)) : [...wb.recent];
    list.sort((a, b) => {
      if (sort === 'name') return a.project.name.localeCompare(b.project.name, 'pt-BR', { sensitivity: 'base', numeric: true });
      const d = a.updatedAt < b.updatedAt ? -1 : a.updatedAt > b.updatedAt ? 1 : 0;
      return sort === 'oldest' ? d : -d;
    });
    return list;
  }, [wb.recent, query, sort]);

  return (
    <section className="wb-projects" aria-label={t.stage.recent}>
      <div className="wb-projects__bar">
        <h2>
          {showTitle && t.stage.recent} <span className="wb-projects__count">{t.stage.projectCount(wb.recent.length)}</span>
        </h2>
        <label className="wb-projects__search">
          <IconSearch size={14} />
          <input
            type="search"
            value={query}
            placeholder={t.stage.searchProjects}
            aria-label={t.stage.searchProjects}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <Segmented<ProjectSort>
          ariaLabel={t.stage.sortBy}
          value={sort}
          onChange={setSort}
          options={[
            { value: 'newest', label: t.stage.sortNewest },
            { value: 'oldest', label: t.stage.sortOldest },
            { value: 'name', label: t.stage.sortName },
          ]}
        />
      </div>
      {items.length === 0 ? (
        <p className="wb-projects__empty">{t.stage.noMatch(query.trim())}</p>
      ) : (
        <div className="wb-empty__grid">
          {items.map((r) => (
            <button
              key={r.id}
              type="button"
              className="wb-recent-card"
              title={r.project.name}
              aria-current={wb.image && r.id === wb.project.id ? true : undefined}
              onClick={() => (onOpened?.(), wb.openProject(r.id))}
            >
              {r.thumbnail ? <img src={r.thumbnail} alt="" loading="lazy" /> : <span />}
              <span className="wb-recent-card__name">{r.project.name}</span>
              <span className="wb-recent-card__date">{dateFmt.format(new Date(r.updatedAt))}</span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
