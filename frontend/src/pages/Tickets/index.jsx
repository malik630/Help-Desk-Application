import React, { useState, useEffect } from 'react'
import {
  Card,
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Tag,
  Space,
  message,
  Row,
  Col,
  Descriptions,
  Timeline,
  Rate,
  Divider,
  Tabs,
  Badge,
  Tooltip,
  Typography,
  Alert,
  Switch,
  Radio,
} from 'antd'
import {
  PlusOutlined,
  EyeOutlined,
  EditOutlined,
  UserOutlined,
  StarOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  ToolOutlined,
  FilterOutlined,
  ReloadOutlined,
  SendOutlined,
  WarningOutlined,
} from '@ant-design/icons'
import api from '../../api/axios'
import { useAuth } from '../../contexts/AuthContext'

const { Option } = Select
const { TextArea } = Input
const { TabPane } = Tabs
const { Text, Title } = Typography

const Tickets = () => {
  const [tickets, setTickets] = useState([])
  const [categories, setCategories] = useState([])
  const [sousCategories, setSousCategories] = useState([])
  const [intervenants, setIntervenants] = useState([])
  const [loading, setLoading] = useState(false)
  // Modals states
  const [createModalVisible, setCreateModalVisible] = useState(false)
  const [detailModalVisible, setDetailModalVisible] = useState(false)
  const [evaluationModalVisible, setEvaluationModalVisible] = useState(false)
  const [assignModalVisible, setAssignModalVisible] = useState(false)
  const [statusModalVisible, setStatusModalVisible] = useState(false)
  const [priorityModalVisible, setPriorityModalVisible] = useState(false)
  const [userInfoModalVisible, setUserInfoModalVisible] = useState(false) // Nouveau modal pour les infos utilisateur

  const [selectedTicket, setSelectedTicket] = useState(null)
  const [selectedUser, setSelectedUser] = useState(null) // Pour les infos utilisateur

  // Forms
  const [createForm] = Form.useForm()
  const [evaluationForm] = Form.useForm()
  const [assignForm] = Form.useForm()
  const [statusForm] = Form.useForm()
  const [priorityForm] = Form.useForm()

  // Filters - modifié pour l'admin
  const [filters, setFilters] = useState({
    statut: '',
    priorite: '',
    solutionProposee: '',
    showSolutionsView: false, // Vue spéciale pour admin
  })

  const { user } = useAuth()

  useEffect(() => {
    fetchTickets()
    fetchCategories()
    if (user?.role === 'UTILISATEUR_PRIVILEGIE') {
      fetchIntervenants()
    }
  }, [user])

  const fetchUserDetails = async (userId) => {
    try {
      const response = await api.get(`/users/${userId}`)
      setSelectedUser(response.data.user)
      setUserInfoModalVisible(true)
    } catch (error) {
      message.error('Erreur lors du chargement des informations utilisateur')
      console.error('Fetch user details error:', error)
    }
  }

  const fetchTickets = async () => {
    try {
      setLoading(true)
      const response = await api.get('/tickets')
      setTickets(response.data.tickets || [])
    } catch (error) {
      message.error('Erreur lors du chargement des tickets')
      console.error('Fetch tickets error:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchCategories = async () => {
    try {
      const response = await api.get('/categories')
      setCategories(response.data.categories || [])
    } catch (error) {
      message.error('Erreur lors du chargement des catégories')
      console.error('Fetch categories error:', error)
    }
  }

  const fetchIntervenants = async () => {
    try {
      // Utiliser la route users existante avec un paramètre de requête pour filtrer les intervenants
      const response = await api.get('/users/intervenants')
      setIntervenants(response.data.intervenants || [])
    } catch (error) {
      message.error('Erreur lors du chargement des intervenants')
      console.error('Fetch intervenants error:', error)
    }
  }

  const fetchTicketDetails = async (ticketId) => {
    try {
      const response = await api.get(`/tickets/${ticketId}`)
      setSelectedTicket(response.data.ticket)
      setDetailModalVisible(true)
    } catch (error) {
      message.error('Erreur lors du chargement des détails')
      console.error('Fetch ticket details error:', error)
    }
  }

  const handleCreateTicket = async (values) => {
    try {
      await api.post('/tickets', values)
      message.success('Ticket créé avec succès')
      setCreateModalVisible(false)
      createForm.resetFields()
      fetchTickets()
    } catch (error) {
      message.error(
        error.response?.data?.message || 'Erreur lors de la création',
      )
    }
  }

  const handleAssignTicket = async (values) => {
    try {
      const endpoint = selectedTicket?.intervenantActuel
        ? `/tickets/${selectedTicket.id}/reassign`
        : `/tickets/${selectedTicket.id}/assign`

      await api.put(endpoint, values)
      message.success(
        `Ticket ${selectedTicket?.intervenantActuel ? 'réassigné' : 'assigné'} avec succès`,
      )
      setAssignModalVisible(false)
      assignForm.resetFields()
      fetchTickets()
    } catch (error) {
      message.error(
        error.response?.data?.message || "Erreur lors de l'assignation",
      )
    }
  }

  const handleUpdateStatus = async (values) => {
    try {
      await api.put(`/tickets/${selectedTicket.id}/status`, values)
      message.success('Statut mis à jour avec succès')
      setStatusModalVisible(false)
      statusForm.resetFields()
      fetchTickets()
    } catch (error) {
      message.error(
        error.response?.data?.message || 'Erreur lors de la mise à jour',
      )
    }
  }

  const handleUpdatePriority = async (values) => {
    try {
      await api.put(`/tickets/${selectedTicket.id}/priority`, values)
      message.success('Priorité mise à jour avec succès')
      setPriorityModalVisible(false)
      priorityForm.resetFields()
      fetchTickets()
    } catch (error) {
      message.error(
        error.response?.data?.message || 'Erreur lors de la mise à jour',
      )
    }
  }

  const handleEvaluation = async (values) => {
    try {
      await api.post(`/tickets/${selectedTicket.id}/evaluate`, values)
      message.success('Évaluation enregistrée avec succès')
      setEvaluationModalVisible(false)
      evaluationForm.resetFields()
      fetchTickets()
    } catch (error) {
      message.error(
        error.response?.data?.message || "Erreur lors de l'évaluation",
      )
    }
  }

  const getStatusColor = (status) => {
    const colors = {
      OUVERT: 'red',
      EN_COURS: 'blue',
      EN_ATTENTE: 'orange',
      FERME: 'green',
    }
    return colors[status] || 'default'
  }

  const getStatusLabel = (status) => {
    const labels = {
      OUVERT: 'Ouvert',
      EN_COURS: 'En cours',
      EN_ATTENTE: 'En attente',
      FERME: 'Fermé',
    }
    return labels[status] || status
  }

  const getPriorityColor = (priority) => {
    const colors = {
      BASSE: 'green',
      NORMALE: 'blue',
      HAUTE: 'orange',
      URGENTE: 'red',
    }
    return colors[priority] || 'default'
  }

  const getPriorityLabel = (priority) => {
    const labels = {
      BASSE: 'Basse',
      NORMALE: 'Normale',
      HAUTE: 'Haute',
      URGENTE: 'Urgente',
    }
    return labels[priority] || priority
  }

  const canAssignTicket = (ticket) => {
    return (
      user?.role === 'UTILISATEUR_PRIVILEGIE' &&
      ['OUVERT', 'EN_ATTENTE'].includes(ticket.statut) &&
      ticket.utilisateurCreateur?.id !== user?.id
    )
  }

  const canUpdateStatus = (ticket) => {
    return (
      user?.role === 'INTERVENANT' &&
      ticket.intervenantActuel?.id === user.id &&
      ticket.statut !== 'FERME'
    )
  }

  const canUpdatePriority = (ticket) => {
    return (
      user?.role === 'UTILISATEUR_PRIVILEGIE' &&
      ticket.statut !== 'FERME' &&
      ticket.utilisateurCreateur?.id !== user?.id
    )
  }

  const canEvaluate = (ticket) => {
    return (
      ticket.statut === 'FERME' &&
      ticket.utilisateurCreateur?.id === user?.id &&
      !ticket.evaluation
    )
  }

  const canViewUserInfo = () => {
    return ['INTERVENANT', 'UTILISATEUR_PRIVILEGIE', 'ADMINISTRATEUR'].includes(
      user?.role,
    )
  }

  const getActionButtons = (record) => {
    const actions = []

    // Voir détails - tous les utilisateurs
    actions.push(
      <Button
        key="view"
        icon={<EyeOutlined />}
        size="small"
        onClick={() => fetchTicketDetails(record.id)}
      >
        Voir
      </Button>,
    )

    // Informations utilisateur créateur - Intervenant, Utilisateur privilégié, Administrateur
    if (canViewUserInfo() && record.utilisateurCreateur) {
      actions.push(
        <Button
          key="userInfo"
          icon={<UserOutlined />}
          size="small"
          onClick={() => fetchUserDetails(record.utilisateurCreateur.id)}
        >
          Créateur
        </Button>,
      )
    }

    // Assigner/Réassigner - Utilisateur privilégié (seulement ses tickets)
    if (canAssignTicket(record)) {
      actions.push(
        <Button
          key="assign"
          icon={<UserOutlined />}
          size="small"
          type="primary"
          onClick={() => {
            setSelectedTicket(record)
            assignForm.resetFields()
            assignForm.setFieldsValue({
              priorite: record.priorite,
            })
            setAssignModalVisible(true)
          }}
        >
          {record.intervenantActuel ? 'Réassigner' : 'Assigner'}
        </Button>,
      )
    }

    // Changer priorité - Utilisateur privilégié (seulement ses tickets)
    if (canUpdatePriority(record)) {
      actions.push(
        <Button
          key="priority"
          icon={<ExclamationCircleOutlined />}
          size="small"
          onClick={() => {
            setSelectedTicket(record)
            priorityForm.setFieldsValue({ priorite: record.priorite })
            setPriorityModalVisible(true)
          }}
        >
          Priorité
        </Button>,
      )
    }

    // Mettre à jour statut - Intervenant
    if (canUpdateStatus(record)) {
      actions.push(
        <Button
          key="status"
          icon={<ToolOutlined />}
          size="small"
          type="primary"
          onClick={() => {
            setSelectedTicket(record)
            statusForm.resetFields()
            setStatusModalVisible(true)
          }}
        >
          Traiter
        </Button>,
      )
    }

    // Évaluer - Créateur du ticket
    if (canEvaluate(record)) {
      actions.push(
        <Button
          key="evaluate"
          icon={<StarOutlined />}
          size="small"
          type="primary"
          onClick={() => {
            setSelectedTicket(record)
            evaluationForm.resetFields()
            setEvaluationModalVisible(true)
          }}
        >
          Évaluer
        </Button>,
      )
    }

    return actions
  }

  const getFilteredTickets = () => {
    return tickets.filter((ticket) => {
      if (filters.statut && ticket.statut !== filters.statut) return false
      if (filters.priorite && ticket.priorite !== filters.priorite) return false
      if (
        filters.solutionProposee &&
        (!ticket.solutionProposee ||
          !ticket.solutionProposee
            .toLowerCase()
            .includes(filters.solutionProposee.toLowerCase()))
      )
        return false
      // Si la vue solutions est activée, ne montrer que les tickets avec solutions
      if (filters.showSolutionsView && !ticket.solutionProposee) return false
      return true
    })
  }

  // Colonnes pour la vue solutions (Administrateur)
  const getSolutionsColumns = () => [
    {
      title: 'N° Ticket',
      dataIndex: 'numeroTicket',
      key: 'numeroTicket',
      width: 130,
      fixed: 'left',
    },
    {
      title: 'Créé par',
      key: 'creator',
      width: 180,
      render: (_, record) => {
        const creatorName = record.utilisateurCreateur
          ? `${record.utilisateurCreateur.prenom} ${record.utilisateurCreateur.nom}`
          : '-'
        return (
          <div
            style={{
              wordWrap: 'break-word',
              whiteSpace: 'normal',
              lineHeight: '1.4',
              minHeight: '22px',
            }}
          >
            {creatorName}
          </div>
        )
      },
    },
    {
      title: 'Intervenant',
      key: 'intervenant',
      width: 180,
      render: (_, record) => {
        const intervenantName = record.intervenantActuel
          ? `${record.intervenantActuel.prenom} ${record.intervenantActuel.nom}`
          : '-'
        return (
          <div
            style={{
              wordWrap: 'break-word',
              whiteSpace: 'normal',
              lineHeight: '1.4',
              minHeight: '22px',
            }}
          >
            {intervenantName}
          </div>
        )
      },
    },
    {
      title: 'Catégorie',
      key: 'category',
      width: 180,
      render: (_, record) => {
        const categoryName = record.categorie?.nomCategorie || '-'
        return (
          <div
            style={{
              wordWrap: 'break-word',
              whiteSpace: 'normal',
              lineHeight: '1.4',
              minHeight: '22px',
            }}
          >
            {categoryName}
          </div>
        )
      },
    },
    {
      title: 'Sous-catégorie',
      key: 'subcategory',
      width: 180,
      render: (_, record) => {
        const subcategoryName = record.sousCategorie?.nomSousCategorie || '-'
        return (
          <div
            style={{
              wordWrap: 'break-word',
              whiteSpace: 'normal',
              lineHeight: '1.4',
              minHeight: '22px',
            }}
          >
            {subcategoryName}
          </div>
        )
      },
    },
    {
      title: 'Solution Proposée',
      dataIndex: 'solutionProposee',
      key: 'solutionProposee',
      width: 300,
      render: (text) => (
        <div
          style={{
            wordWrap: 'break-word',
            whiteSpace: 'normal',
            lineHeight: '1.4',
            minHeight: '22px',
          }}
        >
          {text || '-'}
        </div>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 200,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small" direction="horizontal" wrap={true}>
          <Button
            key="view"
            icon={<EyeOutlined />}
            size="small"
            onClick={() => fetchTicketDetails(record.id)}
          >
            Voir
          </Button>
          <Button
            key="userInfo"
            icon={<UserOutlined />}
            size="small"
            onClick={() => fetchUserDetails(record.utilisateurCreateur.id)}
          >
            Créateur
          </Button>
        </Space>
      ),
    },
  ]

  const columns = [
    {
      title: 'N° Ticket',
      dataIndex: 'numeroTicket',
      key: 'numeroTicket',
      width: 130,
      fixed: 'left',
    },
    {
      title: 'Titre',
      dataIndex: 'titre',
      key: 'titre',
      width: 200,
      render: (text) => (
        <div
          style={{
            wordWrap: 'break-word',
            whiteSpace: 'pre-wrap',
            maxWidth: '180px',
            lineHeight: '1.4',
          }}
        >
          {text}
        </div>
      ),
    },
    {
      title: 'Statut',
      dataIndex: 'statut',
      key: 'statut',
      width: 100,
      render: (status) => (
        <Tag color={getStatusColor(status)}>{getStatusLabel(status)}</Tag>
      ),
    },
    {
      title: 'Priorité',
      dataIndex: 'priorite',
      key: 'priorite',
      width: 90,
      render: (priority) => (
        <Tag color={getPriorityColor(priority)}>
          {getPriorityLabel(priority)}
        </Tag>
      ),
    },
    {
      title: 'Catégorie',
      key: 'category',
      width: 180,
      render: (_, record) => {
        const categoryName = record.categorie?.nomCategorie || '-'
        return (
          <div
            style={{
              wordWrap: 'break-word',
              whiteSpace: 'normal',
              lineHeight: '1.4',
              minHeight: '22px',
            }}
          >
            {categoryName}
          </div>
        )
      },
    },
    {
      title: 'Créé par',
      key: 'creator',
      width: 180,
      render: (_, record) => {
        const creatorName = record.utilisateurCreateur
          ? `${record.utilisateurCreateur.prenom} ${record.utilisateurCreateur.nom}`
          : '-'
        return (
          <div
            style={{
              wordWrap: 'break-word',
              whiteSpace: 'normal',
              lineHeight: '1.4',
              minHeight: '22px',
            }}
          >
            {creatorName}
          </div>
        )
      },
    },
    {
      title: 'Intervenant',
      key: 'intervenant',
      width: 180,
      render: (_, record) => {
        const intervenantName = record.intervenantActuel
          ? `${record.intervenantActuel.prenom} ${record.intervenantActuel.nom}`
          : '-'
        return (
          <div
            style={{
              wordWrap: 'break-word',
              whiteSpace: 'normal',
              lineHeight: '1.4',
              minHeight: '22px',
            }}
          >
            {intervenantName}
          </div>
        )
      },
    },
    ...(user?.role === 'ADMINISTRATEUR'
      ? [
          {
            title: 'Solution',
            dataIndex: 'solutionProposee',
            key: 'solutionProposee',
            width: 220,
            render: (text) => (
              <div
                style={{
                  wordWrap: 'break-word',
                  whiteSpace: 'normal',
                  lineHeight: '1.4',
                  minHeight: '22px',
                }}
              >
                {text || '-'}
              </div>
            ),
          },
        ]
      : []),
    {
      title: 'Date création',
      dataIndex: 'dateCreation',
      key: 'dateCreation',
      width: 120,
      render: (date) => new Date(date).toLocaleDateString('fr-FR'),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 280,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small" direction="horizontal" wrap={true}>
          {getActionButtons(record)}
        </Space>
      ),
    },
  ]

  return (
    <div>
      <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
        <Col>
          <Title level={2} style={{ margin: 0 }}>
            Gestion des Tickets
          </Title>
          <Text type="secondary">
            {user?.role === 'UTILISATEUR_PRIVILEGIE' &&
              'Mode: Utilisateur Privilégié'}
            {user?.role === 'INTERVENANT' && 'Mode: Intervenant'}
            {user?.role === 'ADMINISTRATEUR' && 'Mode: Administrateur'}
            {user?.role === 'UTILISATEUR' && 'Mode: Utilisateur'}
          </Text>
        </Col>
        <Col>
          <Space>
            <Button icon={<ReloadOutlined />} onClick={fetchTickets}>
              Actualiser
            </Button>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => {
                createForm.resetFields()
                setCreateModalVisible(true)
              }}
            >
              Nouveau ticket
            </Button>
          </Space>
        </Col>
      </Row>

      {/* Filtres */}
      <Card style={{ marginBottom: 24 }} size="small">
        <Row gutter={16} align="middle">
          <Col span={3}>
            <Text strong>Filtres :</Text>
          </Col>
          <Col span={4}>
            <Select
              placeholder="Statut"
              allowClear
              style={{ width: '100%' }}
              onChange={(value) =>
                setFilters({ ...filters, statut: value || '' })
              }
            >
              <Option value="OUVERT">Ouvert</Option>
              <Option value="EN_COURS">En cours</Option>
              <Option value="EN_ATTENTE">En attente</Option>
              <Option value="FERME">Fermé</Option>
            </Select>
          </Col>
          <Col span={4}>
            <Select
              placeholder="Priorité"
              allowClear
              style={{ width: '100%' }}
              onChange={(value) =>
                setFilters({ ...filters, priorite: value || '' })
              }
            >
              <Option value="BASSE">Basse</Option>
              <Option value="NORMALE">Normale</Option>
              <Option value="HAUTE">Haute</Option>
              <Option value="URGENTE">Urgente</Option>
            </Select>
          </Col>
          {user?.role === 'ADMINISTRATEUR' && (
            <>
              <Col span={4}>
                <Select
                  placeholder="Solution proposée"
                  allowClear
                  style={{ width: '100%' }}
                  showSearch
                  optionFilterProp="children"
                  styles={{
                    popup: {
                      root: { minWidth: '300px' },
                    },
                  }}
                  onChange={(value) =>
                    setFilters({ ...filters, solutionProposee: value || '' })
                  }
                >
                  {/* Récupérer les solutions uniques de tous les tickets */}
                  {[
                    ...new Set(
                      tickets
                        .filter((ticket) => ticket.solutionProposee)
                        .map((ticket) => ticket.solutionProposee),
                    ),
                  ].map((solution, index) => (
                    <Option key={index} value={solution} title={solution}>
                      {solution.length > 50
                        ? solution.substring(0, 50) + '...'
                        : solution}
                    </Option>
                  ))}
                </Select>
              </Col>
              <Col span={4}>
                <Switch
                  checkedChildren="Vue Solutions"
                  unCheckedChildren="Vue Normale"
                  checked={filters.showSolutionsView}
                  onChange={(checked) =>
                    setFilters({ ...filters, showSolutionsView: checked })
                  }
                />
              </Col>
            </>
          )}
        </Row>
      </Card>

      <Card>
        <Table
          columns={
            user?.role === 'ADMINISTRATEUR' && filters.showSolutionsView
              ? getSolutionsColumns()
              : columns
          }
          dataSource={getFilteredTickets()}
          loading={loading}
          rowKey="id"
          scroll={{
            x:
              user?.role === 'ADMINISTRATEUR' && filters.showSolutionsView
                ? 1400
                : user?.role === 'ADMINISTRATEUR'
                  ? 1700
                  : 1500,
            y: 600,
          }}
          pagination={{
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total) => `Total ${total} tickets`,
            pageSizeOptions: ['10', '20', '50'],
            defaultPageSize: 10,
          }}
          size="middle"
        />
      </Card>

      {/* Modal Créer Ticket */}
      <Modal
        title="Créer un nouveau ticket"
        open={createModalVisible}
        onCancel={() => {
          setCreateModalVisible(false)
          createForm.resetFields()
        }}
        footer={null}
        width={600}
      >
        <Form form={createForm} layout="vertical" onFinish={handleCreateTicket}>
          <Form.Item
            name="titre"
            label="Titre"
            rules={[
              { required: true, message: 'Le titre est requis' },
              {
                min: 5,
                message: 'Le titre doit contenir au moins 5 caractères',
              },
            ]}
          >
            <Input placeholder="Titre du ticket" />
          </Form.Item>

          <Form.Item
            name="description"
            label="Description"
            rules={[
              { required: true, message: 'La description est requise' },
              {
                min: 10,
                message: 'La description doit contenir au moins 10 caractères',
              },
            ]}
          >
            <TextArea
              rows={4}
              placeholder="Description détaillée du problème"
            />
          </Form.Item>

          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="priorite"
                label="Priorité"
                initialValue="NORMALE"
              >
                <Select styles={{ popup: { root: { minWidth: '150px' } } }}>
                  <Option value="BASSE" title="Basse">
                    Basse
                  </Option>
                  <Option value="NORMALE" title="Normale">
                    Normale
                  </Option>
                  <Option value="HAUTE" title="Haute">
                    Haute
                  </Option>
                  <Option value="URGENTE" title="Urgente">
                    Urgente
                  </Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="idCategorie"
                label="Catégorie"
                rules={[
                  { required: true, message: 'La catégorie est requise' },
                ]}
              >
                <Select
                  placeholder="Sélectionner une catégorie"
                  showSearch
                  optionFilterProp="children"
                  styles={{
                    popup: {
                      root: { minWidth: '300px' },
                    },
                  }}
                  onChange={async (value) => {
                    try {
                      const response = await api.get(
                        `/categories/${value}/sub-categories`,
                      )
                      setSousCategories(response.data.sousCategories || [])
                      createForm.setFieldsValue({ idSousCategorie: undefined })
                    } catch (error) {
                      console.error('Erreur chargement sous-catégories:', error)
                    }
                  }}
                >
                  {categories.map((cat) => (
                    <Option
                      key={cat.id}
                      value={cat.id}
                      title={cat.nomCategorie}
                    >
                      {cat.nomCategorie}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="idSousCategorie"
                label="Sous-catégorie"
                rules={[
                  { required: true, message: 'La sous-catégorie est requise' },
                ]}
              >
                <Select
                  placeholder="Sélectionner une sous-catégorie"
                  showSearch
                  optionFilterProp="children"
                  styles={{
                    popup: {
                      root: { minWidth: '300px' },
                    },
                  }}
                >
                  {sousCategories.map((sousCat) => (
                    <Option
                      key={sousCat.id}
                      value={sousCat.id}
                      title={sousCat.nomSousCategorie}
                    >
                      {sousCat.nomSousCategorie}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                Créer le ticket
              </Button>
              <Button
                onClick={() => {
                  setCreateModalVisible(false)
                  createForm.resetFields()
                }}
              >
                Annuler
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal Assigner Ticket */}
      <Modal
        title={
          selectedTicket?.intervenantActuel
            ? 'Réassigner le ticket'
            : 'Assigner le ticket'
        }
        open={assignModalVisible}
        onCancel={() => {
          setAssignModalVisible(false)
          assignForm.resetFields()
        }}
        footer={null}
      >
        <Form form={assignForm} layout="vertical" onFinish={handleAssignTicket}>
          <Alert
            message={`Ticket: ${selectedTicket?.numeroTicket} - ${selectedTicket?.titre}`}
            type="info"
            style={{ marginBottom: 16 }}
          />

          <Form.Item
            name="idIntervenant"
            label="Intervenant"
            rules={[{ required: true, message: "L'intervenant est requis" }]}
          >
            <Select
              placeholder="Sélectionner un intervenant"
              styles={{ popup: { root: { minWidth: '250px' } } }}
            >
              {intervenants.map((intervenant) => (
                <Option
                  key={intervenant.id}
                  value={intervenant.id}
                  title={`${intervenant.prenom} ${intervenant.nom}`}
                >
                  {intervenant.prenom} {intervenant.nom}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                {selectedTicket?.intervenantActuel ? 'Réassigner' : 'Assigner'}
              </Button>
              <Button
                onClick={() => {
                  setAssignModalVisible(false)
                  assignForm.resetFields()
                }}
              >
                Annuler
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal Traitement Ticket (Intervenant) */}
      <Modal
        title="Traitement du ticket"
        open={statusModalVisible}
        onCancel={() => {
          setStatusModalVisible(false)
          statusForm.resetFields()
        }}
        footer={null}
        width={600}
      >
        <Form form={statusForm} layout="vertical" onFinish={handleUpdateStatus}>
          <Alert
            message={`Ticket: ${selectedTicket?.numeroTicket} - ${selectedTicket?.titre}`}
            type="info"
            style={{ marginBottom: 16 }}
          />

          <Form.Item
            name="statut"
            label="Action à effectuer"
            rules={[{ required: true, message: 'Une action est requise' }]}
          >
            <Radio.Group>
              <Radio value="EN_ATTENTE">Marquer comme échouée</Radio>
              <Radio value="FERME">Terminer l'intervention</Radio>
            </Radio.Group>
          </Form.Item>

          <Form.Item
            name="descriptionIntervention"
            label="Description de l'intervention"
          >
            <TextArea
              rows={3}
              placeholder="Décrivez les actions effectuées..."
            />
          </Form.Item>

          <Form.Item label="Solution proposée (recommandée pour ce type de problème)">
            <TextArea
              rows={2}
              disabled
              style={{
                backgroundColor: '#f5f5f5',
                color: '#595959',
                cursor: 'not-allowed',
              }}
              value={
                selectedTicket?.sousCategorie?.solutionType ||
                'Aucune solution type définie'
              }
            />
          </Form.Item>

          <Form.Item name="solutionAppliquee" label="Solution appliquée">
            <TextArea rows={2} placeholder="Solution mise en place..." />
          </Form.Item>

          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="tempsPasse" label="Temps passé (minutes)">
                <Input type="number" placeholder="Ex: 30" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" icon={<SendOutlined />}>
                Mettre à jour
              </Button>
              <Button
                onClick={() => {
                  setStatusModalVisible(false)
                  statusForm.resetFields()
                }}
              >
                Annuler
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal Changer Priorité */}
      <Modal
        title="Modifier la priorité"
        open={priorityModalVisible}
        onCancel={() => {
          setPriorityModalVisible(false)
          priorityForm.resetFields()
        }}
        footer={null}
      >
        <Form
          form={priorityForm}
          layout="vertical"
          onFinish={handleUpdatePriority}
        >
          <Alert
            message={`Ticket: ${selectedTicket?.numeroTicket} - ${selectedTicket?.titre}`}
            type="info"
            style={{ marginBottom: 16 }}
          />

          <Form.Item
            name="priorite"
            label="Nouvelle priorité"
            rules={[{ required: true, message: 'La priorité est requise' }]}
          >
            <Select styles={{ popup: { root: { minWidth: '150px' } } }}>
              <Option value="BASSE" title="Basse">
                Basse
              </Option>
              <Option value="NORMALE" title="Normale">
                Normale
              </Option>
              <Option value="HAUTE" title="Haute">
                Haute
              </Option>
              <Option value="URGENTE" title="Urgente">
                Urgente
              </Option>
            </Select>
          </Form.Item>

          <Form.Item name="commentaire" label="Commentaire (optionnel)">
            <TextArea
              rows={2}
              placeholder="Raison du changement de priorité..."
            />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                Modifier
              </Button>
              <Button
                onClick={() => {
                  setPriorityModalVisible(false)
                  priorityForm.resetFields()
                }}
              >
                Annuler
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal Évaluation */}
      <Modal
        title="Évaluer l'intervention"
        open={evaluationModalVisible}
        onCancel={() => {
          setEvaluationModalVisible(false)
          evaluationForm.resetFields()
        }}
        footer={null}
      >
        <Form
          form={evaluationForm}
          layout="vertical"
          onFinish={handleEvaluation}
        >
          <Alert
            message={`Évaluation pour le ticket: ${selectedTicket?.numeroTicket}`}
            description={`Intervenant: ${selectedTicket?.intervenantActuel?.prenom} ${selectedTicket?.intervenantActuel?.nom}`}
            type="info"
            style={{ marginBottom: 16 }}
          />

          <Form.Item
            name="note"
            label="Note générale"
            rules={[{ required: true, message: 'La note est requise' }]}
          >
            <Rate />
          </Form.Item>

          <Form.Item
            name="rapiditeIntervention"
            label="Rapidité de l'intervention"
          >
            <Rate />
          </Form.Item>

          <Form.Item name="qualiteSolution" label="Qualité de la solution">
            <Rate />
          </Form.Item>

          <Form.Item name="courtoisie" label="Courtoisie">
            <Rate />
          </Form.Item>

          <Form.Item name="commentaire" label="Commentaire (optionnel)">
            <TextArea
              rows={3}
              placeholder="Vos commentaires sur l'intervention..."
            />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                Évaluer
              </Button>
              <Button
                onClick={() => {
                  setEvaluationModalVisible(false)
                  evaluationForm.resetFields()
                }}
              >
                Annuler
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal Détails Ticket */}
      <Modal
        title={`Détails du ticket - ${selectedTicket?.numeroTicket}`}
        open={detailModalVisible}
        onCancel={() => {
          setDetailModalVisible(false)
          setSelectedTicket(null)
        }}
        footer={null}
        width={800}
      >
        {selectedTicket && (
          <Tabs defaultActiveKey="details">
            <TabPane tab="Informations" key="details">
              <Descriptions bordered size="small" column={2}>
                <Descriptions.Item label="N° Ticket" span={1}>
                  <Badge
                    status="processing"
                    text={selectedTicket.numeroTicket}
                  />
                </Descriptions.Item>
                <Descriptions.Item label="Statut" span={1}>
                  <Tag color={getStatusColor(selectedTicket.statut)}>
                    {getStatusLabel(selectedTicket.statut)}
                  </Tag>
                </Descriptions.Item>
                <Descriptions.Item label="Priorité" span={1}>
                  <Tag color={getPriorityColor(selectedTicket.priorite)}>
                    {getPriorityLabel(selectedTicket.priorite)}
                  </Tag>
                </Descriptions.Item>
                <Descriptions.Item label="Date création" span={1}>
                  {new Date(selectedTicket.dateCreation).toLocaleString(
                    'fr-FR',
                  )}
                </Descriptions.Item>
                <Descriptions.Item label="Créé par" span={1}>
                  {selectedTicket.utilisateurCreateur
                    ? `${selectedTicket.utilisateurCreateur.prenom} ${selectedTicket.utilisateurCreateur.nom}`
                    : '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Intervenant actuel" span={1}>
                  {selectedTicket.intervenantActuel ? (
                    `${selectedTicket.intervenantActuel.prenom} ${selectedTicket.intervenantActuel.nom}`
                  ) : (
                    <Text type="secondary">Non assigné</Text>
                  )}
                </Descriptions.Item>
                <Descriptions.Item label="Catégorie" span={1}>
                  {selectedTicket.categorie?.nomCategorie || '-'}
                </Descriptions.Item>
                <Descriptions.Item label="Sous-catégorie" span={1}>
                  {selectedTicket.sousCategorie?.nomSousCategorie || '-'}
                </Descriptions.Item>
                {selectedTicket.dateAssignation && (
                  <Descriptions.Item label="Date assignation" span={1}>
                    {new Date(selectedTicket.dateAssignation).toLocaleString(
                      'fr-FR',
                    )}
                  </Descriptions.Item>
                )}
                {selectedTicket.dateFermeture && (
                  <Descriptions.Item label="Date fermeture" span={1}>
                    {new Date(selectedTicket.dateFermeture).toLocaleString(
                      'fr-FR',
                    )}
                  </Descriptions.Item>
                )}
              </Descriptions>

              <Divider />

              <Title level={5}>Description du problème</Title>
              <div
                style={{
                  padding: 12,
                  backgroundColor: '#f5f5f5',
                  borderRadius: 6,
                  marginBottom: 16,
                  whiteSpace: 'pre-wrap',
                  wordWrap: 'break-word',
                }}
              >
                <Text>{selectedTicket.description}</Text>
              </div>

              {selectedTicket.solutionProposee && (
                <>
                  <Title level={5}>Solution proposée</Title>
                  <div
                    style={{
                      padding: 12,
                      backgroundColor: '#f0f9e8',
                      borderRadius: 6,
                      border: '1px solid #b7eb8f',
                      whiteSpace: 'pre-wrap',
                      wordWrap: 'break-word',
                    }}
                  >
                    <Text>{selectedTicket.solutionProposee}</Text>
                  </div>
                </>
              )}
            </TabPane>

            <TabPane tab="Interventions" key="interventions">
              {selectedTicket.interventions &&
              selectedTicket.interventions.length > 0 ? (
                <Timeline>
                  {selectedTicket.interventions.map((intervention) => (
                    <Timeline.Item
                      key={intervention.id}
                      dot={
                        intervention.statutIntervention === 'TERMINEE' ? (
                          <CheckCircleOutlined style={{ color: '#52c41a' }} />
                        ) : intervention.statutIntervention === 'ECHEC' ? (
                          <ExclamationCircleOutlined
                            style={{ color: '#f5222d' }}
                          />
                        ) : (
                          <ClockCircleOutlined style={{ color: '#1890ff' }} />
                        )
                      }
                    >
                      <div style={{ marginBottom: 16 }}>
                        <Text strong>
                          {intervention.intervenant.prenom}{' '}
                          {intervention.intervenant.nom}
                        </Text>
                        <br />
                        <Text type="secondary">
                          Début:{' '}
                          {new Date(intervention.dateDebut).toLocaleString(
                            'fr-FR',
                          )}
                        </Text>
                        {intervention.dateFin && (
                          <>
                            <br />
                            <Text type="secondary">
                              Fin:{' '}
                              {new Date(intervention.dateFin).toLocaleString(
                                'fr-FR',
                              )}
                            </Text>
                          </>
                        )}
                        <br />
                        <Tag
                          color={
                            intervention.statutIntervention === 'TERMINEE'
                              ? 'green'
                              : intervention.statutIntervention === 'ECHEC'
                                ? 'red'
                                : 'blue'
                          }
                        >
                          {intervention.statutIntervention === 'TERMINEE'
                            ? 'Terminée'
                            : intervention.statutIntervention === 'ECHEC'
                              ? 'Échec'
                              : 'En cours'}
                        </Tag>
                        {intervention.descriptionIntervention && (
                          <div
                            style={{
                              marginTop: 8,
                              whiteSpace: 'pre-wrap',
                              wordWrap: 'break-word',
                            }}
                          >
                            <Text>{intervention.descriptionIntervention}</Text>
                          </div>
                        )}
                        {intervention.solutionAppliquee && (
                          <div
                            style={{
                              marginTop: 8,
                              padding: 8,
                              backgroundColor: '#f0f9e8',
                              borderRadius: 4,
                              whiteSpace: 'pre-wrap',
                              wordWrap: 'break-word',
                            }}
                          >
                            <Text strong>Solution appliquée: </Text>
                            <Text>{intervention.solutionAppliquee}</Text>
                          </div>
                        )}
                        {intervention.tempsPasse && (
                          <div style={{ marginTop: 4 }}>
                            <Text type="secondary">
                              Temps passé: {intervention.tempsPasse} minutes
                            </Text>
                          </div>
                        )}
                      </div>
                    </Timeline.Item>
                  ))}
                </Timeline>
              ) : (
                <Alert
                  message="Aucune intervention"
                  description="Ce ticket n'a pas encore d'interventions."
                  type="info"
                  showIcon
                />
              )}
            </TabPane>

            <TabPane tab="Historique" key="history">
              {selectedTicket.actions && selectedTicket.actions.length > 0 ? (
                <Timeline>
                  {selectedTicket.actions.map((action) => (
                    <Timeline.Item key={action.id}>
                      <div>
                        <Text strong>
                          {action.utilisateur.prenom} {action.utilisateur.nom}
                        </Text>
                        <Text type="secondary" style={{ marginLeft: 8 }}>
                          ({action.utilisateur.role})
                        </Text>
                        <br />
                        <Text type="secondary">
                          {new Date(action.dateAction).toLocaleString('fr-FR')}
                        </Text>
                        <br />
                        <Tag color="blue">{action.typeAction}</Tag>
                        {action.commentaire && (
                          <div
                            style={{
                              marginTop: 4,
                              whiteSpace: 'pre-wrap',
                              wordWrap: 'break-word',
                            }}
                          >
                            <Text>{action.commentaire}</Text>
                          </div>
                        )}
                      </div>
                    </Timeline.Item>
                  ))}
                </Timeline>
              ) : (
                <Alert
                  message="Aucun historique"
                  description="Aucune action n'a été enregistrée pour ce ticket."
                  type="info"
                  showIcon
                />
              )}
            </TabPane>

            {selectedTicket.evaluation && (
              <TabPane tab="Évaluation" key="evaluation">
                <Card>
                  <Descriptions bordered size="small">
                    <Descriptions.Item label="Note générale">
                      <Rate disabled value={selectedTicket.evaluation.note} />
                      <Text style={{ marginLeft: 8 }}>
                        ({selectedTicket.evaluation.note}/5)
                      </Text>
                    </Descriptions.Item>
                    {selectedTicket.evaluation.rapiditeIntervention && (
                      <Descriptions.Item label="Rapidité">
                        <Rate
                          disabled
                          value={selectedTicket.evaluation.rapiditeIntervention}
                        />
                        <Text style={{ marginLeft: 8 }}>
                          ({selectedTicket.evaluation.rapiditeIntervention}/5)
                        </Text>
                      </Descriptions.Item>
                    )}
                    {selectedTicket.evaluation.qualiteSolution && (
                      <Descriptions.Item label="Qualité solution">
                        <Rate
                          disabled
                          value={selectedTicket.evaluation.qualiteSolution}
                        />
                        <Text style={{ marginLeft: 8 }}>
                          ({selectedTicket.evaluation.qualiteSolution}/5)
                        </Text>
                      </Descriptions.Item>
                    )}
                    {selectedTicket.evaluation.courtoisie && (
                      <Descriptions.Item label="Courtoisie">
                        <Rate
                          disabled
                          value={selectedTicket.evaluation.courtoisie}
                        />
                        <Text style={{ marginLeft: 8 }}>
                          ({selectedTicket.evaluation.courtoisie}/5)
                        </Text>
                      </Descriptions.Item>
                    )}
                    <Descriptions.Item label="Date évaluation">
                      {new Date(
                        selectedTicket.evaluation.dateEvaluation,
                      ).toLocaleString('fr-FR')}
                    </Descriptions.Item>
                  </Descriptions>
                  {selectedTicket.evaluation.commentaire && (
                    <div style={{ marginTop: 16 }}>
                      <Title level={5}>Commentaire</Title>
                      <div
                        style={{
                          padding: 12,
                          backgroundColor: '#f5f5f5',
                          borderRadius: 6,
                          whiteSpace: 'pre-wrap',
                          wordWrap: 'break-word',
                        }}
                      >
                        <Text>{selectedTicket.evaluation.commentaire}</Text>
                      </div>
                    </div>
                  )}
                </Card>
              </TabPane>
            )}
          </Tabs>
        )}
      </Modal>
      {/* Modal Informations Utilisateur Créateur */}
      <Modal
        title="Informations de l'utilisateur créateur"
        open={userInfoModalVisible}
        onCancel={() => {
          setUserInfoModalVisible(false)
          setSelectedUser(null)
        }}
        footer={null}
        width={600}
      >
        {selectedUser && (
          <Descriptions bordered size="small" column={2}>
            <Descriptions.Item
              label="Nom"
              span={1}
              style={{ whiteSpace: 'normal', wordBreak: 'keep-all' }}
            >
              {selectedUser.nom}
            </Descriptions.Item>
            <Descriptions.Item
              label="Prénom"
              span={1}
              style={{ whiteSpace: 'normal', wordBreak: 'keep-all' }}
            >
              {selectedUser.prenom}
            </Descriptions.Item>
            <Descriptions.Item
              label="Email"
              span={2}
              style={{ whiteSpace: 'normal', wordBreak: 'keep-all' }}
            >
              {selectedUser.email}
            </Descriptions.Item>
            <Descriptions.Item
              label="Rôle"
              span={1}
              style={{ whiteSpace: 'normal', wordBreak: 'keep-all' }}
            >
              <Tag color="blue">{selectedUser.role}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Actif" span={1}>
              <Tag color={selectedUser.actif ? 'green' : 'red'}>
                {selectedUser.actif ? 'Oui' : 'Non'}
              </Tag>
            </Descriptions.Item>
            {selectedUser.numeroPoste && (
              <Descriptions.Item label="Numéro de poste" span={1}>
                {selectedUser.numeroPoste}
              </Descriptions.Item>
            )}
            {selectedUser.numeroTelephone && (
              <Descriptions.Item label="Numéro de téléphone" span={1}>
                {selectedUser.numeroTelephone}
              </Descriptions.Item>
            )}
            {selectedUser.etage && (
              <Descriptions.Item label="Étage" span={1}>
                {selectedUser.etage}
              </Descriptions.Item>
            )}
            {selectedUser.directionEntreprise && (
              <Descriptions.Item
                label="Direction"
                span={2}
                style={{ whiteSpace: 'normal', wordBreak: 'keep-all' }}
              >
                {selectedUser.directionEntreprise.nomDirection}
              </Descriptions.Item>
            )}
            {selectedUser.departementInformatique && (
              <Descriptions.Item
                label="Département Informatique"
                span={2}
                style={{ whiteSpace: 'normal', wordBreak: 'keep-all' }}
              >
                {selectedUser.departementInformatique.nomDepartement}
              </Descriptions.Item>
            )}
            <Descriptions.Item label="Date de création" span={2}>
              {new Date(selectedUser.dateCreation).toLocaleString('fr-FR')}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  )
}

export default Tickets
