import React from 'react';
import type { RouteComponentProps } from 'react-router-dom';

import AgentDetailContent from './AgentDetailContent';

const AgentDetailPage: React.FC<RouteComponentProps<{ name: string }>> = ({
    history,
    location,
    match,
}) => {
    const name = decodeURIComponent(match?.params?.name || '');
    return <AgentDetailContent name={name} history={history} location={location} />;
};

export default AgentDetailPage;
