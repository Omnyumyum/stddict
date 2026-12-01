import type { StdWord } from '@/lib/types';

interface WordsTableProps {
  words: StdWord[];
  emptyMessage: string;
  onEdit: (word: StdWord) => void;
  onDelete: (word: StdWord) => void;
}

const ROW_ACTION_CLASS =
  'inline-flex items-center justify-center min-w-[44px] min-h-[44px] md:min-w-0 md:min-h-0 md:h-7 px-2 rounded-lg border border-border bg-card hover:bg-surface text-[13px] leading-4 font-medium text-ink transition-colors cursor-pointer whitespace-nowrap';

const TH_CLASS =
  'h-9 px-3 bg-surface border-b border-border text-[12px] leading-4 font-normal text-muted whitespace-nowrap';
const TD_CLASS = 'h-10 px-3 py-1 border-b border-border align-middle';

export function WordsTable({
  words,
  emptyMessage,
  onEdit,
  onDelete,
}: WordsTableProps) {
  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left text-[14px] leading-5 text-ink">
          <thead>
            <tr>
              <th scope="col" className={TH_CLASS}>
                단어명
              </th>
              <th scope="col" className={TH_CLASS}>
                영문약어
              </th>
              <th scope="col" className={TH_CLASS}>
                영문명
              </th>
              <th scope="col" className={TH_CLASS}>
                분류어
              </th>
              <th scope="col" className={TH_CLASS}>
                금칙어
              </th>
              <th scope="col" className={`${TH_CLASS} text-right`}>
                관리
              </th>
            </tr>
          </thead>
          <tbody>
            {words.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-3 py-6 text-center text-[14px] leading-5 text-muted"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              words.map((word) => (
                <tr key={word.id} className="hover:bg-surface transition-colors">
                  <td className={`${TD_CLASS} font-medium`}>
                    <span className="block max-w-[200px] truncate" title={word.name}>
                      {word.name}
                    </span>
                  </td>
                  <td className={TD_CLASS}>
                    <span className="inline-block max-w-[200px] truncate align-middle px-2 py-1 rounded bg-surface border border-border font-mono text-[13px] leading-[18px] font-medium">
                      {word.abbr}
                    </span>
                  </td>
                  <td className={TD_CLASS}>
                    <span
                      className="block max-w-[200px] truncate"
                      title={word.engName}
                    >
                      {word.engName || '-'}
                    </span>
                  </td>
                  <td className={TD_CLASS}>
                    {word.isClassWord ? (
                      <span className="inline-flex items-center gap-2 whitespace-nowrap">
                        <span className="px-2 py-[2px] rounded-full border border-status-pass-border bg-status-pass-bg text-status-pass text-[12px] leading-4 font-medium">
                          분류어
                        </span>
                        {word.defaultType ? (
                          <span className="px-1 py-[2px] rounded bg-surface border border-border font-mono text-[11px] leading-[14px] font-medium text-muted">
                            {word.defaultType}
                          </span>
                        ) : null}
                      </span>
                    ) : (
                      <span className="text-muted">-</span>
                    )}
                  </td>
                  <td className={TD_CLASS}>
                    {word.forbidden.length > 0 ? (
                      <span className="flex flex-wrap gap-1">
                        {word.forbidden.map((item) => (
                          <span
                            key={item}
                            className="max-w-[160px] truncate px-2 py-[2px] rounded-full bg-surface border border-border text-[12px] leading-4 text-muted"
                          >
                            {item}
                          </span>
                        ))}
                      </span>
                    ) : (
                      <span className="text-muted">-</span>
                    )}
                  </td>
                  <td className={`${TD_CLASS} text-right`}>
                    <span className="inline-flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onEdit(word)}
                        aria-label={`${word.name} 수정`}
                        className={ROW_ACTION_CLASS}
                      >
                        수정
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(word)}
                        aria-label={`${word.name} 삭제`}
                        className={ROW_ACTION_CLASS}
                      >
                        삭제
                      </button>
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
