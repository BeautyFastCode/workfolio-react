import { Row } from 'react-bootstrap';
import { listTasks, useListTasks } from '../../../api/generated';
import { DataLoadingPlaceholder } from '../../../shared/components/DataLoadingPlaceholder';
import { readQuery } from '../../../shared/lib/api-response';
import type { Locale } from '../../../shared/lib/locale';
import type { Theme } from '../../../shared/lib/theme';
import { TaskItem } from './TaskItem';

type TasksProps = {
  locale: Locale;
  theme: Theme;
};

export function Tasks({ locale, theme }: TasksProps) {
  const query = useListTasks(locale, { query: readQuery((options) => listTasks(locale, options)) });
  const items = query.data?.data.items;
  if (!items?.length) return <DataLoadingPlaceholder locale={locale} query={query} />;

  return (
    <Row className="g-4 align-items-start mt-4 mb-5">
      {items.map((task, index) => (
        <TaskItem key={`${task.name}-${index}`} task={task} locale={locale} theme={theme} />
      ))}
    </Row>
  );
}
