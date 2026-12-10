import { Col, Row } from 'react-bootstrap';
import type { PublicTechnologyGroup } from '../../../api/models';
import { Icon } from '../../../shared/components/Icon';
import './TechnologyGroup.css';

type TechnologyGroupProps = {
  group: PublicTechnologyGroup;
};

export function TechnologyGroup({ group }: TechnologyGroupProps) {
  return (
    <>
      <h4 className="h5 fw-light mt-4 mb-3 text-muted-custom">{group.name}</h4>
      <Row className="g-3">
        {group.items?.map((item, index) => (
          <Col xs={6} md={4} lg={3} key={`${item.name}-${index}`}>
            <div className="technologies-card text-center h-100">
              <Icon name={item.icon} className="text-accent" />
              <span>{item.name}</span>
            </div>
          </Col>
        ))}
      </Row>
    </>
  );
}
