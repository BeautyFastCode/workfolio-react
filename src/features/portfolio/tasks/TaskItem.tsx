import { Col } from 'react-bootstrap';
import { useTranslation } from 'react-i18next';
import type { PublicTask } from '../../../api/models';
import { ThemedImage } from '../../../shared/components/ThemedImage';
import type { Locale } from '../../../shared/lib/locale';
import type { Theme } from '../../../shared/lib/theme';

type TaskItemProps = {
  task: PublicTask;
  locale: Locale;
  theme: Theme;
};

export function TaskItem({ task, locale, theme }: TaskItemProps) {
  const { t } = useTranslation('translation', { lng: locale });

  return (
    <>
      <Col md={3}>
        <ThemedImage
          theme={theme}
          darkUrl={task.darkUrl}
          lightUrl={task.lightUrl}
          alt={task.name}
        />
      </Col>
      <Col md={9}>
        <h3 className="mb-3">{task.name}</h3>
        <p className="mb-2">{task.description}</p>
        <p className="mb-2">
          <strong className="text-accent">{t('portfolio.tools')}:</strong> {task.tools}
        </p>
        <p className="mb-0">
          <strong className="text-accent">{t('portfolio.impact')}:</strong> {task.impact}
        </p>
      </Col>
    </>
  );
}
