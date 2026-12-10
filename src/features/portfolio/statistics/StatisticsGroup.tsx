import { Col, Row } from 'react-bootstrap';
import type { PublicStatisticGroup } from '../../../api/models';
import { Icon } from '../../../shared/components/Icon';
import './StatisticsGroup.css';

type StatisticsGroupProps = {
  group: PublicStatisticGroup;
};

export function StatisticsGroup({ group }: StatisticsGroupProps) {
  return (
    <div className="mt-5">
      <div className="text-center mb-4">
        <p className="text-uppercase tracking-widest text-accent fs-6">{group.name}</p>
      </div>
      <Row xs={1} sm={2} lg={4} className="g-4 justify-content-center">
        {group.items?.map((item, index) => (
          <Col key={`${item.name}-${index}`}>
            <div className="statistics-card p-4 text-center h-100">
              <div className="d-flex gap-2 mb-1 justify-content-center align-items-center">
                <Icon name={item.icon} className="text-accent mb-0" />
                <p className="value h2 fw-bold mb-0">{item.value}</p>
              </div>
              <p className="label text-uppercase tracking-wider mb-0">{item.name}</p>
            </div>
          </Col>
        ))}
      </Row>
    </div>
  );
}
