import React, { useState, useEffect } from 'react'
import {
  Card,
  Row,
  Col,
  Statistic,
  Spin,
  Alert,
  Table,
  Tag,
  Typography,
  Space,
  Avatar,
  Empty,
  Progress,
  Tabs,
  Divider,
  Button,
  message,
} from 'antd'
import {
  CustomerServiceOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  FileTextOutlined,
  HourglassOutlined,
  TrophyOutlined,
  UserOutlined,
  FireOutlined,
  LineChartOutlined,
  BarChartOutlined,
  TeamOutlined,
  StarOutlined,
  GlobalOutlined,
  ApartmentOutlined,
  ReloadOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons'
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  LineChart,
  Line,
} from 'recharts'
import api from '../../api/axios'

const { Title, Text } = Typography

const Dashboard = () => {
  const [dashboardStats, setDashboardStats] = useState(null)
  const [departmentStats, setDepartmentStats] = useState(null)
  const [globalStats, setGlobalStats] = useState(null)
  const [userActivity, setUserActivity] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState('overview')
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    fetchAllStats()
  }, [])

  const fetchAllStats = async () => {
    try {
      setLoading(true)
      setError(null)

      const requests = [
        api
          .get('/stats/dashboard')
          .catch((err) => ({ error: err, data: null })),
        api
          .get('/stats/department')
          .catch((err) => ({ error: err, data: null })),
        api.get('/stats/global').catch((err) => ({ error: err, data: null })),
        api.get('/stats/activity').catch((err) => ({ error: err, data: null })),
      ]

      const [dashboardRes, departmentRes, globalRes, activityRes] =
        await Promise.all(requests)

      if (dashboardRes.data) setDashboardStats(dashboardRes.data)
      if (departmentRes.data) setDepartmentStats(departmentRes.data)
      if (globalRes.data) setGlobalStats(globalRes.data)
      if (activityRes.data) setUserActivity(activityRes.data)

      const errors = [
        dashboardRes,
        departmentRes,
        globalRes,
        activityRes,
      ].filter((r) => r.error)
      if (errors.length > 0 && errors.length < 4) {
        message.warning('Certaines statistiques ne sont pas disponibles')
      } else if (errors.length === 4) {
        setError('Erreur lors du chargement des statistiques')
      }
    } catch (error) {
      setError('Erreur lors du chargement des statistiques')
      console.error('Erreur stats:', error)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const handleRefresh = () => {
    setRefreshing(true)
    fetchAllStats()
  }

  const getStatutColor = (statut) => {
    const colors = {
      OUVERT: 'blue',
      EN_COURS: 'orange',
      EN_ATTENTE: 'gold',
      FERME: 'green',
    }
    return colors[statut] || 'default'
  }

  const getPrioriteColor = (priorite) => {
    const colors = {
      URGENTE: 'red',
      HAUTE: 'orange',
      NORMALE: 'blue',
      BASSE: 'default',
    }
    return colors[priorite] || 'default'
  }

  const getPrioriteIcon = (priorite) => {
    if (priorite === 'URGENTE') return <FireOutlined />
    if (priorite === 'HAUTE') return <ThunderboltOutlined />
    return null
  }

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div
          style={{
            background: 'white',
            padding: '12px',
            border: '1px solid #f0f0f0',
            borderRadius: '8px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
          }}
        >
          <p style={{ margin: 0, fontWeight: 'bold' }}>{label}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ margin: '4px 0', color: entry.color }}>
              {entry.name}: {entry.value}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '400px',
        }}
      >
        <Spin size="large" tip="Chargement des statistiques..." />
      </div>
    )
  }

  if (error) {
    return (
      <Alert
        message="Erreur"
        description={error}
        type="error"
        showIcon
        style={{ margin: '24px' }}
        action={
          <Button type="primary" danger onClick={fetchAllStats}>
            Réessayer
          </Button>
        }
      />
    )
  }

  const tauxResolution =
    dashboardStats?.summary?.totalTickets > 0
      ? (
          (dashboardStats.summary.ticketsFermes /
            dashboardStats.summary.totalTickets) *
          100
        ).toFixed(1)
      : 0

  const pieDataStatut = dashboardStats
    ? [
        {
          name: 'Ouverts',
          value: dashboardStats.summary.ticketsOuverts,
          color: '#1890ff',
        },
        {
          name: 'En cours',
          value: dashboardStats.summary.ticketsEnCours,
          color: '#faad14',
        },
        {
          name: 'En attente',
          value: dashboardStats.summary.ticketsEnAttente,
          color: '#ff7a45',
        },
        {
          name: 'Fermés',
          value: dashboardStats.summary.ticketsFermes,
          color: '#52c41a',
        },
      ].filter((item) => item.value > 0)
    : []

  const pieDataPriorite = dashboardStats?.repartitionPriorite
    ? [
        {
          name: 'Urgente',
          value: dashboardStats.repartitionPriorite.urgente,
          color: '#ff4d4f',
        },
        {
          name: 'Haute',
          value: dashboardStats.repartitionPriorite.haute,
          color: '#faad14',
        },
        {
          name: 'Normale',
          value: dashboardStats.repartitionPriorite.moyenne,
          color: '#1890ff',
        },
        {
          name: 'Basse',
          value: dashboardStats.repartitionPriorite.basse,
          color: '#52c41a',
        },
      ].filter((item) => item.value > 0)
    : []

  const evaluationData = departmentStats?.evaluations
    ? [
        {
          critere: 'Rapidité',
          note: departmentStats.evaluations.averageRapidite || 0,
          fullMark: 5,
        },
        {
          critere: 'Qualité',
          note: departmentStats.evaluations.averageQualite || 0,
          fullMark: 5,
        },
        {
          critere: 'Courtoisie',
          note: departmentStats.evaluations.averageCourtoisie || 0,
          fullMark: 5,
        },
      ]
    : []

  const ticketsColumns = [
    {
      title: 'Ticket',
      dataIndex: 'titre',
      key: 'titre',
      render: (text, record) => (
        <Space direction="vertical" size={0}>
          <Space>
            <Text strong>{text}</Text>
            {record.priorite === 'URGENTE' && (
              <Tag icon={<FireOutlined />} color="red">
                URGENT
              </Tag>
            )}
          </Space>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            #{record.id} • {record.categorie?.nomCategorie || 'N/A'}
          </Text>
        </Space>
      ),
    },
    {
      title: 'Statut',
      dataIndex: 'statut',
      key: 'statut',
      render: (statut) => (
        <Tag color={getStatutColor(statut)}>{statut?.replace(/_/g, ' ')}</Tag>
      ),
    },
    {
      title: 'Priorité',
      dataIndex: 'priorite',
      key: 'priorite',
      render: (priorite) => (
        <Tag
          icon={getPrioriteIcon(priorite)}
          color={getPrioriteColor(priorite)}
        >
          {priorite}
        </Tag>
      ),
    },
    {
      title: 'Créateur',
      key: 'createur',
      render: (_, record) => (
        <Space>
          <Avatar size="small" icon={<UserOutlined />} />
          <Text>
            {record.utilisateurCreateur?.prenom}{' '}
            {record.utilisateurCreateur?.nom}
          </Text>
        </Space>
      ),
    },
    {
      title: 'Intervenant',
      key: 'intervenant',
      render: (_, record) =>
        record.intervenantActuel ? (
          <Space>
            <Avatar size="small" style={{ backgroundColor: '#52c41a' }}>
              {record.intervenantActuel?.prenom?.[0]}
            </Avatar>
            <Text>
              {record.intervenantActuel?.prenom} {record.intervenantActuel?.nom}
            </Text>
          </Space>
        ) : (
          <Text type="secondary">Non assigné</Text>
        ),
    },
  ]

  const tempsResolutionColumns = [
    {
      title: 'Nom',
      dataIndex: 'nom',
      key: 'nom',
      render: (text) => <Text strong>{text}</Text>,
    },
    {
      title: 'Temps moyen',
      dataIndex: 'tempsMoyen',
      key: 'tempsMoyen',
      render: (temps) => (
        <Space>
          <ClockCircleOutlined style={{ color: '#1890ff' }} />
          <Text>{temps}h</Text>
        </Space>
      ),
      sorter: (a, b) => a.tempsMoyen - b.tempsMoyen,
    },
    {
      title: 'Tickets traités',
      dataIndex: 'nombreTickets',
      key: 'nombreTickets',
      render: (nombre) => <Tag color="blue">{nombre}</Tag>,
      sorter: (a, b) => a.nombreTickets - b.nombreTickets,
    },
  ]

  const intervenantsColumns = [
    {
      title: 'Intervenant',
      key: 'nom',
      render: (_, record) => (
        <Space>
          <Avatar icon={<UserOutlined />}>{record.prenom?.[0]}</Avatar>
          <span>
            {record.prenom} {record.nom}
          </span>
        </Space>
      ),
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
    },
    {
      title: 'Tickets en cours',
      key: 'enCours',
      render: (_, record) => (
        <Tag color="orange">{record._count?.ticketsIntervention || 0}</Tag>
      ),
    },
    {
      title: 'Total interventions',
      key: 'interventions',
      render: (_, record) => (
        <Tag color="blue">{record._count?.interventions || 0}</Tag>
      ),
    },
  ]

  const sousCategoriesColumns = [
    {
      title: 'Sous-catégorie',
      dataIndex: 'nomSousCategorie',
      key: 'nomSousCategorie',
      render: (text) => <Text strong>{text}</Text>,
    },
    {
      title: 'Catégorie',
      key: 'categorie',
      render: (_, record) => (
        <Tag color="blue">{record.categorie?.nomCategorie || 'N/A'}</Tag>
      ),
    },
    {
      title: 'Tickets',
      key: 'tickets',
      render: (_, record) => (
        <Tag color="green">{record._count?.tickets || 0}</Tag>
      ),
    },
  ]

  const departementsColumns = [
    {
      title: 'Département',
      dataIndex: 'nom',
      key: 'nom',
      render: (text) => (
        <Space>
          <ApartmentOutlined />
          <Text strong>{text}</Text>
        </Space>
      ),
    },
    {
      title: 'Tickets',
      dataIndex: 'totalTickets',
      key: 'totalTickets',
      render: (val) => <Tag color="blue">{val}</Tag>,
      sorter: (a, b) => a.totalTickets - b.totalTickets,
    },
    {
      title: 'Utilisateurs',
      dataIndex: 'totalUtilisateurs',
      key: 'totalUtilisateurs',
      render: (val) => <Tag color="green">{val}</Tag>,
    },
    {
      title: 'Sous-catégories',
      dataIndex: 'totalSousCategories',
      key: 'totalSousCategories',
      render: (val) => <Tag color="orange">{val}</Tag>,
    },
  ]

  const topIntervenantsColumns = [
    {
      title: 'Nom',
      dataIndex: 'nom',
      key: 'nom',
      render: (text, record, index) => (
        <Space>
          {index < 3 && (
            <TrophyOutlined
              style={{ color: ['#FFD700', '#C0C0C0', '#CD7F32'][index] }}
            />
          )}
          <Text strong>{text}</Text>
        </Space>
      ),
    },
    {
      title: 'Département',
      dataIndex: 'departement',
      key: 'departement',
      render: (text) => <Text type="secondary">{text}</Text>,
    },
    {
      title: 'Note moyenne',
      dataIndex: 'moyenneNote',
      key: 'moyenneNote',
      render: (note) => (
        <Space>
          <StarOutlined style={{ color: '#faad14' }} />
          <Text strong style={{ color: '#faad14' }}>
            {note}/5
          </Text>
        </Space>
      ),
      sorter: (a, b) => a.moyenneNote - b.moyenneNote,
    },
    {
      title: 'Tickets fermés',
      dataIndex: 'ticketsFermes',
      key: 'ticketsFermes',
      render: (val) => <Tag color="green">{val}</Tag>,
    },
    {
      title: 'Évaluations',
      dataIndex: 'totalEvaluations',
      key: 'totalEvaluations',
      render: (val) => <Tag color="blue">{val}</Tag>,
    },
  ]

  return (
    <div style={{ padding: '24px', background: '#f0f2f5', minHeight: '100vh' }}>
      <div
        style={{
          marginBottom: '24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div>
          <Title level={2} style={{ margin: 0, color: '#1890ff' }}>
            📊 Tableau de bord
          </Title>
          <Text type="secondary">
            Statistiques globales et départementales - Vue d'ensemble complète
          </Text>
        </div>
        <Button
          icon={<ReloadOutlined spin={refreshing} />}
          onClick={handleRefresh}
          loading={refreshing}
        >
          Actualiser
        </Button>
      </div>

      <Tabs activeKey={activeTab} onChange={setActiveTab} size="large">
        {/* ONGLET 1: VUE D'ENSEMBLE */}
        <Tabs.TabPane
          tab={
            <span>
              <LineChartOutlined />
              Vue d'ensemble
            </span>
          }
          key="overview"
        >
          {/* Cartes principales */}
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} lg={6}>
              <Card
                hoverable
                style={{
                  borderRadius: '12px',
                  background:
                    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  border: 'none',
                  boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
                }}
              >
                <Statistic
                  title={
                    <span
                      style={{
                        color: 'rgba(255,255,255,0.85)',
                        fontSize: '14px',
                      }}
                    >
                      Total Tickets
                    </span>
                  }
                  value={dashboardStats?.summary?.totalTickets || 0}
                  valueStyle={{
                    color: '#fff',
                    fontWeight: 'bold',
                    fontSize: '32px',
                  }}
                  prefix={<FileTextOutlined style={{ color: '#fff' }} />}
                />
              </Card>
            </Col>

            <Col xs={24} sm={12} lg={6}>
              <Card
                hoverable
                style={{
                  borderRadius: '12px',
                  background:
                    'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                  border: 'none',
                  boxShadow: '0 4px 12px rgba(245, 87, 108, 0.3)',
                }}
              >
                <Statistic
                  title={
                    <span
                      style={{
                        color: 'rgba(255,255,255,0.85)',
                        fontSize: '14px',
                      }}
                    >
                      Tickets Ouverts
                    </span>
                  }
                  value={dashboardStats?.summary?.ticketsOuverts || 0}
                  valueStyle={{
                    color: '#fff',
                    fontWeight: 'bold',
                    fontSize: '32px',
                  }}
                  prefix={<CustomerServiceOutlined style={{ color: '#fff' }} />}
                />
              </Card>
            </Col>

            <Col xs={24} sm={12} lg={6}>
              <Card
                hoverable
                style={{
                  borderRadius: '12px',
                  background:
                    'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
                  border: 'none',
                  boxShadow: '0 4px 12px rgba(250, 112, 154, 0.3)',
                }}
              >
                <Statistic
                  title={
                    <span
                      style={{
                        color: 'rgba(255,255,255,0.85)',
                        fontSize: '14px',
                      }}
                    >
                      En Cours
                    </span>
                  }
                  value={dashboardStats?.summary?.ticketsEnCours || 0}
                  valueStyle={{
                    color: '#fff',
                    fontWeight: 'bold',
                    fontSize: '32px',
                  }}
                  prefix={<ClockCircleOutlined style={{ color: '#fff' }} />}
                />
              </Card>
            </Col>

            <Col xs={24} sm={12} lg={6}>
              <Card
                hoverable
                style={{
                  borderRadius: '12px',
                  background:
                    'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)',
                  border: 'none',
                  boxShadow: '0 4px 12px rgba(255, 107, 107, 0.3)',
                }}
              >
                <Statistic
                  title={
                    <span
                      style={{
                        color: 'rgba(255,255,255,0.85)',
                        fontSize: '14px',
                      }}
                    >
                      Urgents
                    </span>
                  }
                  value={dashboardStats?.summary?.ticketsUrgents || 0}
                  valueStyle={{
                    color: '#fff',
                    fontWeight: 'bold',
                    fontSize: '32px',
                  }}
                  prefix={<FireOutlined style={{ color: '#fff' }} />}
                />
              </Card>
            </Col>
          </Row>

          {/* Cartes secondaires */}
          <Row gutter={[16, 16]} style={{ marginTop: '16px' }}>
            <Col xs={24} sm={12} lg={6}>
              <Card hoverable style={{ borderRadius: '12px' }}>
                <Statistic
                  title="En Attente"
                  value={dashboardStats?.summary?.ticketsEnAttente || 0}
                  valueStyle={{ color: '#ff7a45' }}
                  prefix={<HourglassOutlined />}
                />
              </Card>
            </Col>

            <Col xs={24} sm={12} lg={6}>
              <Card hoverable style={{ borderRadius: '12px' }}>
                <Statistic
                  title="Fermés"
                  value={dashboardStats?.summary?.ticketsFermes || 0}
                  valueStyle={{ color: '#52c41a' }}
                  prefix={<CheckCircleOutlined />}
                />
              </Card>
            </Col>

            <Col xs={24} sm={12} lg={6}>
              <Card hoverable style={{ borderRadius: '12px' }}>
                <Statistic
                  title="Taux de résolution"
                  value={tauxResolution}
                  suffix="%"
                  valueStyle={{ color: '#722ed1' }}
                  prefix={<TrophyOutlined />}
                />
                <Progress
                  percent={parseFloat(tauxResolution)}
                  strokeColor="#722ed1"
                  showInfo={false}
                  style={{ marginTop: '8px' }}
                />
              </Card>
            </Col>

            <Col xs={24} sm={12} lg={6}>
              <Card hoverable style={{ borderRadius: '12px' }}>
                <Statistic
                  title="Temps moyen résolution"
                  value={dashboardStats?.summary?.tempsResolutionMoyen || 0}
                  suffix="h"
                  valueStyle={{ color: '#1890ff' }}
                  prefix={<ClockCircleOutlined />}
                />
              </Card>
            </Col>
          </Row>

          {/* Graphiques */}
          <Row gutter={[16, 16]} style={{ marginTop: '16px' }}>
            <Col xs={24} lg={12}>
              <Card
                title={
                  <Space>
                    <LineChartOutlined style={{ color: '#1890ff' }} />
                    Évolution des tickets
                  </Space>
                }
                style={{ borderRadius: '12px' }}
              >
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={dashboardStats?.evolutionTickets || []}>
                    <defs>
                      <linearGradient
                        id="colorTotal"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#1890ff"
                          stopOpacity={0.8}
                        />
                        <stop
                          offset="95%"
                          stopColor="#1890ff"
                          stopOpacity={0}
                        />
                      </linearGradient>
                      <linearGradient
                        id="colorFermes"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#52c41a"
                          stopOpacity={0.8}
                        />
                        <stop
                          offset="95%"
                          stopColor="#52c41a"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="mois" stroke="#999" />
                    <YAxis stroke="#999" />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    <Area
                      type="monotone"
                      dataKey="total"
                      stroke="#1890ff"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#colorTotal)"
                      name="Total"
                    />
                    <Area
                      type="monotone"
                      dataKey="fermes"
                      stroke="#52c41a"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#colorFermes)"
                      name="Fermés"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </Card>
            </Col>

            <Col xs={24} lg={12}>
              <Card
                title={
                  <Space>
                    <BarChartOutlined style={{ color: '#52c41a' }} />
                    Top 5 Catégories
                  </Space>
                }
                style={{ borderRadius: '12px' }}
              >
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={dashboardStats?.topCategories || []}
                    layout="vertical"
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis type="number" stroke="#999" />
                    <YAxis
                      dataKey="nom"
                      type="category"
                      stroke="#999"
                      width={100}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar
                      dataKey="totalTickets"
                      fill="#1890ff"
                      radius={[0, 8, 8, 0]}
                      name="Tickets"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </Card>
            </Col>
          </Row>

          {/* Graphiques circulaires */}
          <Row gutter={[16, 16]} style={{ marginTop: '16px' }}>
            <Col xs={24} lg={12}>
              <Card
                title="🎯 Répartition par statut"
                style={{ borderRadius: '12px' }}
              >
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieDataStatut}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) =>
                        `${name} ${(percent * 100).toFixed(0)}%`
                      }
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {pieDataStatut.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </Card>
            </Col>
            <Col xs={24} lg={12}>
              <Card
                title="🎯 Répartition par priorité"
                style={{ borderRadius: '12px' }}
              >
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieDataPriorite}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) =>
                        `${name} ${(percent * 100).toFixed(0)}%`
                      }
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {pieDataPriorite.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </Card>
            </Col>
          </Row>

          {/* Temps de résolution */}
          <Row gutter={[16, 16]} style={{ marginTop: '16px' }}>
            <Col xs={24} lg={12}>
              <Card
                title={
                  <Space>
                    <ClockCircleOutlined style={{ color: '#722ed1' }} />
                    Temps moyen par catégorie
                  </Space>
                }
                style={{ borderRadius: '12px' }}
              >
                <Table
                  columns={tempsResolutionColumns}
                  dataSource={dashboardStats?.tempsResolutionParCategorie || []}
                  rowKey="nom"
                  pagination={false}
                  size="small"
                  locale={{ emptyText: <Empty description="Aucune donnée" /> }}
                />
              </Card>
            </Col>

            <Col xs={24} lg={12}>
              <Card
                title={
                  <Space>
                    <ClockCircleOutlined style={{ color: '#13c2c2' }} />
                    Temps moyen par sous-catégorie
                  </Space>
                }
                style={{ borderRadius: '12px' }}
              >
                <Table
                  columns={tempsResolutionColumns}
                  dataSource={
                    dashboardStats?.tempsResolutionParSousCategorie || []
                  }
                  rowKey="nom"
                  pagination={false}
                  size="small"
                  locale={{ emptyText: <Empty description="Aucune donnée" /> }}
                />
              </Card>
            </Col>
          </Row>

          {/* Tickets récents */}
          <Row gutter={[16, 16]} style={{ marginTop: '16px' }}>
            <Col span={24}>
              <Card title="🎫 Tickets récents" style={{ borderRadius: '12px' }}>
                <Table
                  columns={ticketsColumns}
                  dataSource={dashboardStats?.ticketsRecents || []}
                  rowKey="id"
                  pagination={false}
                  locale={{
                    emptyText: <Empty description="Aucun ticket récent" />,
                  }}
                  scroll={{ x: 'max-content' }}
                />
              </Card>
            </Col>
          </Row>
        </Tabs.TabPane>

        {/* ONGLET 2: DÉPARTEMENT */}
        <Tabs.TabPane
          tab={
            <span>
              <ApartmentOutlined />
              Mon département
            </span>
          }
          key="department"
        >
          {departmentStats ? (
            <Row gutter={[16, 16]}>
              {/* Infos département */}
              <Col span={24}>
                <Card
                  title={
                    <Space>
                      <ApartmentOutlined
                        style={{ color: '#1890ff', fontSize: '20px' }}
                      />
                      <span style={{ fontSize: '18px' }}>
                        {departmentStats.departement?.nomDepartement}
                      </span>
                    </Space>
                  }
                  style={{
                    borderRadius: '12px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                  }}
                >
                  <Row gutter={[16, 16]}>
                    <Col xs={24} sm={8}>
                      <Statistic
                        title="Intervenants actifs"
                        value={
                          departmentStats.departement?.utilisateurs?.length || 0
                        }
                        prefix={<TeamOutlined />}
                        valueStyle={{ color: '#1890ff' }}
                      />
                    </Col>
                    <Col xs={24} sm={8}>
                      <Statistic
                        title="Sous-catégories"
                        value={
                          departmentStats.departement?.sousCategories?.length ||
                          0
                        }
                        prefix={<FileTextOutlined />}
                        valueStyle={{ color: '#52c41a' }}
                      />
                    </Col>
                    <Col xs={24} sm={8}>
                      <Statistic
                        title="Temps résolution moyen"
                        value={departmentStats.tempsResolutionMoyen || 0}
                        suffix="h"
                        prefix={<ClockCircleOutlined />}
                        valueStyle={{ color: '#faad14' }}
                      />
                    </Col>
                  </Row>
                </Card>
              </Col>

              {/* Évaluations et performance */}
              <Col xs={24} lg={12}>
                <Card
                  title={
                    <Space>
                      <StarOutlined
                        style={{ color: '#faad14', fontSize: '18px' }}
                      />
                      <span>Évaluations du département</span>
                    </Space>
                  }
                  style={{ borderRadius: '12px' }}
                >
                  <div style={{ marginBottom: '20px', textAlign: 'center' }}>
                    <Text strong style={{ fontSize: '48px', color: '#faad14' }}>
                      {departmentStats.evaluations?.averageNote?.toFixed(1) ||
                        0}
                    </Text>
                    <Text style={{ fontSize: '24px', color: '#999' }}>/5</Text>
                    <div>
                      <Text type="secondary">
                        Basé sur {departmentStats.evaluations?.count || 0}{' '}
                        évaluation(s)
                      </Text>
                    </div>
                  </div>

                  {evaluationData.length > 0 && (
                    <ResponsiveContainer width="100%" height={250}>
                      <RadarChart data={evaluationData}>
                        <PolarGrid />
                        <PolarAngleAxis dataKey="critere" />
                        <PolarRadiusAxis domain={[0, 5]} />
                        <Radar
                          name="Note"
                          dataKey="note"
                          stroke="#faad14"
                          fill="#faad14"
                          fillOpacity={0.6}
                        />
                        <Tooltip />
                      </RadarChart>
                    </ResponsiveContainer>
                  )}

                  <Divider />

                  <Space direction="vertical" style={{ width: '100%' }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                      }}
                    >
                      <Text>Rapidité d'intervention</Text>
                      <Text strong>
                        {departmentStats.evaluations?.averageRapidite?.toFixed(
                          1,
                        ) || 0}
                        /5
                      </Text>
                    </div>
                    <Progress
                      percent={
                        (departmentStats.evaluations?.averageRapidite / 5) * 100
                      }
                      strokeColor="#1890ff"
                      showInfo={false}
                    />

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                      }}
                    >
                      <Text>Qualité de la solution</Text>
                      <Text strong>
                        {departmentStats.evaluations?.averageQualite?.toFixed(
                          1,
                        ) || 0}
                        /5
                      </Text>
                    </div>
                    <Progress
                      percent={
                        (departmentStats.evaluations?.averageQualite / 5) * 100
                      }
                      strokeColor="#52c41a"
                      showInfo={false}
                    />

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                      }}
                    >
                      <Text>Courtoisie</Text>
                      <Text strong>
                        {departmentStats.evaluations?.averageCourtoisie?.toFixed(
                          1,
                        ) || 0}
                        /5
                      </Text>
                    </div>
                    <Progress
                      percent={
                        (departmentStats.evaluations?.averageCourtoisie / 5) *
                        100
                      }
                      strokeColor="#722ed1"
                      showInfo={false}
                    />
                  </Space>
                </Card>
              </Col>

              {/* Évolution mensuelle */}
              <Col xs={24} lg={12}>
                <Card
                  title={
                    <Space>
                      <LineChartOutlined style={{ color: '#1890ff' }} />
                      <span>Évolution mensuelle</span>
                    </Space>
                  }
                  style={{ borderRadius: '12px' }}
                >
                  <ResponsiveContainer width="100%" height={588}>
                    <LineChart
                      data={Object.entries(
                        departmentStats.statsParMois || {},
                      ).map(([mois, stats]) => ({
                        mois,
                        ...stats,
                      }))}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="mois" />
                      <YAxis />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="total"
                        stroke="#1890ff"
                        strokeWidth={2}
                        name="Total"
                      />
                      <Line
                        type="monotone"
                        dataKey="ouverts"
                        stroke="#ff7a45"
                        strokeWidth={2}
                        name="Ouverts"
                      />
                      <Line
                        type="monotone"
                        dataKey="fermes"
                        stroke="#52c41a"
                        strokeWidth={2}
                        name="Fermés"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </Card>
              </Col>

              {/* Liste intervenants */}
              <Col span={24}>
                <Card
                  title={
                    <Space>
                      <TeamOutlined
                        style={{ color: '#52c41a', fontSize: '18px' }}
                      />
                      <span>Intervenants du département</span>
                    </Space>
                  }
                  style={{ borderRadius: '12px' }}
                >
                  <Table
                    dataSource={departmentStats.departement?.utilisateurs || []}
                    rowKey="id"
                    pagination={{ pageSize: 10 }}
                    columns={intervenantsColumns}
                    locale={{
                      emptyText: <Empty description="Aucun intervenant" />,
                    }}
                  />
                </Card>
              </Col>

              {/* Sous-catégories */}
              <Col span={24}>
                <Card
                  title={
                    <Space>
                      <FileTextOutlined style={{ color: '#722ed1' }} />
                      <span>Sous-catégories gérées</span>
                    </Space>
                  }
                  style={{ borderRadius: '12px' }}
                >
                  <Table
                    dataSource={
                      departmentStats.departement?.sousCategories || []
                    }
                    rowKey="id"
                    pagination={{ pageSize: 10 }}
                    columns={sousCategoriesColumns}
                    locale={{
                      emptyText: <Empty description="Aucune sous-catégorie" />,
                    }}
                  />
                </Card>
              </Col>
            </Row>
          ) : (
            <Empty description="Aucune donnée de département disponible" />
          )}
        </Tabs.TabPane>

        {/* ONGLET 3: STATISTIQUES GLOBALES */}
        <Tabs.TabPane
          tab={
            <span>
              <GlobalOutlined />
              Vue globale
            </span>
          }
          key="global"
        >
          {globalStats ? (
            <Row gutter={[16, 16]}>
              {/* Résumé global */}
              <Col xs={12} sm={6}>
                <Card hoverable style={{ borderRadius: '12px' }}>
                  <Statistic
                    title="Utilisateurs"
                    value={globalStats.resume?.totalUtilisateurs || 0}
                    prefix={<UserOutlined />}
                    valueStyle={{ color: '#1890ff' }}
                  />
                </Card>
              </Col>
              <Col xs={12} sm={6}>
                <Card hoverable style={{ borderRadius: '12px' }}>
                  <Statistic
                    title="Tickets"
                    value={globalStats.resume?.totalTickets || 0}
                    prefix={<FileTextOutlined />}
                    valueStyle={{ color: '#52c41a' }}
                  />
                </Card>
              </Col>
              <Col xs={12} sm={6}>
                <Card hoverable style={{ borderRadius: '12px' }}>
                  <Statistic
                    title="Catégories"
                    value={globalStats.resume?.totalCategories || 0}
                    prefix={<BarChartOutlined />}
                    valueStyle={{ color: '#faad14' }}
                  />
                </Card>
              </Col>
              <Col xs={12} sm={6}>
                <Card hoverable style={{ borderRadius: '12px' }}>
                  <Statistic
                    title="Départements"
                    value={globalStats.resume?.totalDepartements || 0}
                    prefix={<ApartmentOutlined />}
                    valueStyle={{ color: '#722ed1' }}
                  />
                </Card>
              </Col>

              {/* Tickets par département */}
              <Col xs={24} lg={16}>
                <Card
                  title={
                    <Space>
                      <BarChartOutlined style={{ color: '#1890ff' }} />
                      <span>Répartition par département</span>
                    </Space>
                  }
                  style={{ borderRadius: '12px' }}
                >
                  <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={globalStats.ticketsParDepartement || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="nom" tick={false} />
                      <YAxis />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend />
                      <Bar
                        dataKey="totalTickets"
                        fill="#1890ff"
                        name="Tickets"
                      />
                      <Bar
                        dataKey="totalUtilisateurs"
                        fill="#52c41a"
                        name="Utilisateurs"
                      />
                      <Bar
                        dataKey="totalSousCategories"
                        fill="#faad14"
                        name="Sous-catégories"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </Card>
              </Col>

              {/* Top catégories */}
              <Col xs={24} lg={8}>
                <Card
                  title={
                    <Space>
                      <TrophyOutlined style={{ color: '#faad14' }} />
                      <span>Top catégories</span>
                    </Space>
                  }
                  style={{ borderRadius: '12px' }}
                >
                  <ResponsiveContainer width="100%" height={170}>
                    <PieChart>
                      <Pie
                        data={globalStats.topCategories || []}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={false} // ← DÉSACTIVER LES LABELS
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="totalTickets"
                      >
                        {(globalStats.topCategories || []).map(
                          (entry, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={
                                [
                                  '#1890ff',
                                  '#52c41a',
                                  '#faad14',
                                  '#722ed1',
                                  '#ff7a45',
                                ][index]
                              }
                            />
                          ),
                        )}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div style={{ marginTop: '12px' }}>
                    {(globalStats.topCategories || [])
                      .slice(0, 5)
                      .map((cat, index) => (
                        <div
                          key={index}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            padding: '6px 0',
                            fontSize: '12px',
                          }}
                        >
                          <Space size="small">
                            <div
                              style={{
                                width: '10px',
                                height: '10px',
                                borderRadius: '2px',
                                backgroundColor: [
                                  '#1890ff',
                                  '#52c41a',
                                  '#faad14',
                                  '#722ed1',
                                  '#ff7a45',
                                ][index],
                              }}
                            />
                            <Text style={{ fontSize: '12px' }}>{cat.nom}</Text>
                          </Space>
                          <Tag
                            color="blue"
                            style={{ fontSize: '11px', padding: '0 6px' }}
                          >
                            {cat.totalTickets}
                          </Tag>
                        </div>
                      ))}
                  </div>
                </Card>
              </Col>

              {/* Tableau départements détaillé */}
              <Col span={24}>
                <Card
                  title={
                    <Space>
                      <ApartmentOutlined style={{ color: '#722ed1' }} />
                      <span>Détails par département</span>
                    </Space>
                  }
                  style={{ borderRadius: '12px' }}
                >
                  <Table
                    dataSource={globalStats.ticketsParDepartement || []}
                    rowKey="id"
                    pagination={{ pageSize: 10 }}
                    columns={departementsColumns}
                    locale={{
                      emptyText: <Empty description="Aucun département" />,
                    }}
                  />
                </Card>
              </Col>

              {/* Top intervenants */}
              <Col span={24}>
                <Card
                  title={
                    <Space>
                      <TrophyOutlined
                        style={{ color: '#faad14', fontSize: '18px' }}
                      />
                      <span>Top 10 Intervenants</span>
                    </Space>
                  }
                  style={{ borderRadius: '12px' }}
                  extra={<Text type="secondary">Classés par note moyenne</Text>}
                >
                  <Table
                    dataSource={globalStats.performanceIntervenants || []}
                    rowKey="id"
                    pagination={false}
                    columns={topIntervenantsColumns}
                    locale={{
                      emptyText: <Empty description="Aucun intervenant" />,
                    }}
                  />
                </Card>
              </Col>
            </Row>
          ) : (
            <Empty description="Aucune donnée globale disponible" />
          )}
        </Tabs.TabPane>

        {/* ONGLET 4: MON ACTIVITÉ */}
        <Tabs.TabPane
          tab={
            <span>
              <UserOutlined />
              Mon activité
            </span>
          }
          key="activity"
        >
          {userActivity ? (
            <Row gutter={[16, 16]}>
              <Col span={24}>
                <Card
                  title={
                    <Space size="large">
                      <Avatar
                        size={64}
                        icon={<UserOutlined />}
                        style={{ backgroundColor: '#1890ff' }}
                      />
                      <div>
                        <div style={{ fontSize: '20px', fontWeight: 'bold' }}>
                          {userActivity.utilisateur?.nom}
                        </div>
                        <Text type="secondary" style={{ fontSize: '14px' }}>
                          {userActivity.utilisateur?.email}
                        </Text>
                        <div style={{ marginTop: '4px' }}>
                          <Tag color="blue">
                            {userActivity.utilisateur?.role}
                          </Tag>
                        </div>
                      </div>
                    </Space>
                  }
                  style={{
                    borderRadius: '12px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                  }}
                >
                  <Row gutter={[16, 16]}>
                    <Col xs={24} sm={8}>
                      <Card type="inner" style={{ background: '#f0f2f5' }}>
                        <Statistic
                          title="Tickets créés"
                          value={userActivity.activite?.ticketsCrees || 0}
                          prefix={<FileTextOutlined />}
                          valueStyle={{ color: '#1890ff' }}
                        />
                      </Card>
                    </Col>
                    <Col xs={24} sm={8}>
                      <Card type="inner" style={{ background: '#f0f2f5' }}>
                        <Statistic
                          title="Tickets administrés"
                          value={
                            userActivity.activite?.statsGestion
                              ?.ticketsAdministres || 0
                          }
                          prefix={<CheckCircleOutlined />}
                          valueStyle={{ color: '#52c41a' }}
                        />
                      </Card>
                    </Col>
                    <Col xs={24} sm={8}>
                      <Card type="inner" style={{ background: '#f0f2f5' }}>
                        <Statistic
                          title="Tickets en attente"
                          value={
                            userActivity.activite?.statsGestion
                              ?.ticketsEnAttente || 0
                          }
                          prefix={<HourglassOutlined />}
                          valueStyle={{ color: '#ff7a45' }}
                        />
                      </Card>
                    </Col>
                  </Row>

                  <Divider />

                  <Row gutter={[16, 16]}>
                    <Col xs={24} md={12}>
                      <Card type="inner" title="Informations professionnelles">
                        <Space
                          direction="vertical"
                          style={{ width: '100%' }}
                          size="middle"
                        >
                          <div>
                            <Text type="secondary">Rôle: </Text>
                            <Tag color="blue">
                              {userActivity.utilisateur?.role}
                            </Tag>
                          </div>
                          <div>
                            <Text type="secondary">Direction: </Text>
                            <Text strong>
                              {userActivity.utilisateur?.direction ||
                                'Non spécifié'}
                            </Text>
                          </div>
                          <div>
                            <Text type="secondary">Département: </Text>
                            <Text strong>
                              {userActivity.utilisateur?.departement ||
                                'Non spécifié'}
                            </Text>
                          </div>
                        </Space>
                      </Card>
                    </Col>

                    {userActivity.activite?.statsIntervention && (
                      <Col xs={24} md={12}>
                        <Card type="inner" title="Statistiques d'intervention">
                          <Space
                            direction="vertical"
                            style={{ width: '100%' }}
                            size="middle"
                          >
                            <div>
                              <Text type="secondary">Tickets traités: </Text>
                              <Tag color="green">
                                {
                                  userActivity.activite.statsIntervention
                                    .ticketsTraites
                                }
                              </Tag>
                            </div>
                            <div>
                              <Text type="secondary">Tickets en cours: </Text>
                              <Tag color="orange">
                                {
                                  userActivity.activite.statsIntervention
                                    .ticketsEnCours
                                }
                              </Tag>
                            </div>
                            <div>
                              <Text type="secondary">Note moyenne: </Text>
                              <Space>
                                <StarOutlined style={{ color: '#faad14' }} />
                                <Text strong style={{ color: '#faad14' }}>
                                  {
                                    userActivity.activite.statsIntervention
                                      .moyenneGlobale
                                  }
                                  /5
                                </Text>
                              </Space>
                            </div>
                            <div>
                              <Text type="secondary">Évaluations reçues: </Text>
                              <Tag color="blue">
                                {
                                  userActivity.activite.statsIntervention
                                    .totalEvaluations
                                }
                              </Tag>
                            </div>
                          </Space>
                        </Card>
                      </Col>
                    )}
                  </Row>
                </Card>
              </Col>
            </Row>
          ) : (
            <Empty description="Aucune donnée d'activité disponible" />
          )}
        </Tabs.TabPane>
      </Tabs>
    </div>
  )
}

export default Dashboard
