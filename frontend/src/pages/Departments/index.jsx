import React, { useState, useEffect } from 'react'
import {
  Card,
  Row,
  Col,
  Statistic,
  List,
  Tag,
  Spin,
  message,
  Tabs,
  Button,
  Modal,
  Form,
  Input,
  Popconfirm,
  Space,
  Tooltip,
} from 'antd'
import {
  ApartmentOutlined,
  TeamOutlined,
  FolderOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
} from '@ant-design/icons'
import api from '../../api/axios'

const { TabPane } = Tabs
const { TextArea } = Input

const Departments = () => {
  const [enterpriseDirections, setEnterpriseDirections] = useState([])
  const [itDepartments, setItDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalVisible, setModalVisible] = useState(false)
  const [modalType, setModalType] = useState('') // 'create' | 'edit'
  const [currentRecord, setCurrentRecord] = useState(null)
  const [departmentType, setDepartmentType] = useState('') // 'enterprise' | 'it'
  const [form] = Form.useForm()

  useEffect(() => {
    fetchDepartments()
  }, [])

  const fetchDepartments = async () => {
    try {
      setLoading(true)
      const [enterpriseRes, itRes] = await Promise.all([
        api.get('/departments/enterprise'),
        api.get('/departments/it'),
      ])

      setEnterpriseDirections(enterpriseRes.data.directions)
      setItDepartments(itRes.data.departments)
    } catch (error) {
      message.error('Erreur lors du chargement des départements')
      console.log(error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = (type) => {
    setModalType('create')
    setDepartmentType(type)
    setCurrentRecord(null)
    form.resetFields()
    setModalVisible(true)
  }

  const handleEdit = (record, type) => {
    setModalType('edit')
    setDepartmentType(type)
    setCurrentRecord(record)

    if (type === 'enterprise') {
      form.setFieldsValue({
        nomDirection: record.nomDirection,
        description: record.description,
        chefDirection: record.chefDirection,
        localisation: record.localisation,
      })
    } else {
      form.setFieldsValue({
        nomDepartement: record.nomDepartement,
        description: record.description,
        specialite: record.specialite,
      })
    }

    setModalVisible(true)
  }

  const handleDelete = async (record, type) => {
    try {
      const endpoint =
        type === 'enterprise'
          ? `/departments/enterprise/${record.id}`
          : `/departments/it/${record.id}`

      await api.delete(endpoint)
      message.success('Suppression réussie')
      fetchDepartments()
    } catch (error) {
      const errorMsg =
        error.response?.data?.message || 'Erreur lors de la suppression'
      message.error(errorMsg)
    }
  }

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields()

      let endpoint, data

      if (departmentType === 'enterprise') {
        endpoint =
          modalType === 'create'
            ? '/departments/enterprise'
            : `/departments/enterprise/${currentRecord.id}`
        data = values
      } else {
        endpoint =
          modalType === 'create'
            ? '/departments/it'
            : `/departments/it/${currentRecord.id}`
        data = values
      }

      if (modalType === 'create') {
        await api.post(endpoint, data)
        message.success('Création réussie')
      } else {
        await api.put(endpoint, data)
        message.success('Modification réussie')
      }

      setModalVisible(false)
      form.resetFields()
      fetchDepartments()
    } catch (error) {
      if (error.response?.data?.message) {
        message.error(error.response.data.message)
      } else {
        message.error("Erreur lors de l'opération")
      }
    }
  }

  const handleModalCancel = () => {
    setModalVisible(false)
    form.resetFields()
    setCurrentRecord(null)
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
      </div>
    )
  }

  const getNomDepartement = (item) => {
    return item.nomDirection || item.nomDepartement
  }

  const renderDepartmentList = (
    departments,
    showCategories = false,
    type = 'enterprise',
  ) => (
    <List
      grid={{
        gutter: 16,
        xs: 1,
        sm: 2,
        md: 2,
        lg: 3,
        xl: 3,
        xxl: 4,
      }}
      dataSource={departments}
      renderItem={(item) => (
        <List.Item>
          <Card
            size="small"
            style={{ height: '100%' }}
            actions={[
              <Tooltip title="Modifier">
                <Button
                  type="text"
                  icon={<EditOutlined />}
                  onClick={() => handleEdit(item, type)}
                />
              </Tooltip>,
              <Popconfirm
                title="Êtes-vous sûr de vouloir supprimer cet élément ?"
                description="Cette action est irréversible."
                onConfirm={() => handleDelete(item, type)}
                okText="Oui"
                cancelText="Non"
                okType="danger"
              >
                <Tooltip title="Supprimer">
                  <Button type="text" danger icon={<DeleteOutlined />} />
                </Tooltip>
              </Popconfirm>,
            ]}
          >
            {/* Header personnalisé avec le nom complet et le tag */}
            <div
              style={{
                marginBottom: 16,
                borderBottom: '1px solid #f0f0f0',
                paddingBottom: 12,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 8,
                  marginBottom: 8,
                }}
              >
                <ApartmentOutlined
                  style={{
                    marginTop: 2,
                    color: '#1890ff',
                    flexShrink: 0,
                  }}
                />
                <div
                  style={{
                    flex: 1,
                    minWidth: 0,
                    fontWeight: 600,
                    fontSize: '14px',
                    lineHeight: '1.4',
                    wordWrap: 'break-word',
                    hyphens: 'auto',
                  }}
                >
                  {getNomDepartement(item)}
                </div>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                }}
              >
                <Tag color="blue" size="small">
                  {item._count?.utilisateurs || 0} utilisateurs
                </Tag>
              </div>
            </div>

            {/* Contenu de la card */}
            <div style={{ minHeight: 60 }}>
              <div style={{ marginBottom: 8 }}>
                <TeamOutlined style={{ marginRight: 4 }} />
                <span style={{ fontSize: '12px', color: '#666' }}>
                  {item._count?.utilisateurs || 0} membre(s)
                </span>
              </div>

              {showCategories && item._count?.sousCategories !== undefined && (
                <div style={{ marginBottom: 8 }}>
                  <FolderOutlined style={{ marginRight: 4 }} />
                  <span style={{ fontSize: '12px', color: '#666' }}>
                    {item._count.sousCategories} sous-catégorie(s)
                  </span>
                </div>
              )}

              {/* Informations supplémentaires */}
              {item.chefDirection && (
                <div style={{ fontSize: '11px', color: '#999' }}>
                  Chef: {item.chefDirection}
                </div>
              )}
              {item.specialite && (
                <div style={{ fontSize: '11px', color: '#999' }}>
                  Spécialité: {item.specialite}
                </div>
              )}
              {item.localisation && (
                <div style={{ fontSize: '11px', color: '#999' }}>
                  Lieu: {item.localisation}
                </div>
              )}
            </div>
          </Card>
        </List.Item>
      )}
    />
  )

  const calculateTotalUsers = (departments) => {
    return departments.reduce(
      (total, dept) => total + (dept._count?.utilisateurs || 0),
      0,
    )
  }

  const calculateTotalCategories = (departments) => {
    return departments.reduce(
      (total, dept) => total + (dept._count?.sousCategories || 0),
      0,
    )
  }

  const getModalTitle = () => {
    const action = modalType === 'create' ? 'Créer' : 'Modifier'
    const entity =
      departmentType === 'enterprise' ? 'une Direction' : 'un Département IT'
    return `${action} ${entity}`
  }

  const renderModalFields = () => {
    if (departmentType === 'enterprise') {
      return (
        <>
          <Form.Item
            name="nomDirection"
            label="Nom de la direction"
            rules={[
              {
                required: true,
                message: 'Veuillez saisir le nom de la direction',
              },
            ]}
          >
            <Input placeholder="Ex: Direction Marketing" />
          </Form.Item>

          <Form.Item name="description" label="Description">
            <TextArea rows={3} placeholder="Description de la direction" />
          </Form.Item>

          <Form.Item name="chefDirection" label="Chef de direction">
            <Input placeholder="Nom du responsable" />
          </Form.Item>

          <Form.Item name="localisation" label="Localisation">
            <Input placeholder="Ex: Bâtiment A - 2ème étage" />
          </Form.Item>
        </>
      )
    } else {
      return (
        <>
          <Form.Item
            name="nomDepartement"
            label="Nom du département"
            rules={[
              {
                required: true,
                message: 'Veuillez saisir le nom du département',
              },
            ]}
          >
            <Input placeholder="Ex: Département Réseaux" />
          </Form.Item>

          <Form.Item name="description" label="Description">
            <TextArea rows={3} placeholder="Description du département" />
          </Form.Item>

          <Form.Item name="specialite" label="Spécialité">
            <TextArea rows={2} placeholder="Domaine de spécialité technique" />
          </Form.Item>
        </>
      )
    }
  }

  return (
    <div>
      <h1 style={{ marginBottom: 24 }}>Gestion des Départements</h1>

      {/* Statistiques globales */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8} md={6}>
          <Card>
            <Statistic
              title="Directions d'entreprise"
              value={enterpriseDirections.length}
              valueStyle={{ color: '#1890ff' }}
              prefix={<ApartmentOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8} md={6}>
          <Card>
            <Statistic
              title="Départements IT"
              value={itDepartments.length}
              valueStyle={{ color: '#52c41a' }}
              prefix={<ApartmentOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8} md={6}>
          <Card>
            <Statistic
              title="Total utilisateurs"
              value={calculateTotalUsers([...enterpriseDirections])}
              valueStyle={{ color: '#722ed1' }}
              prefix={<TeamOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8} md={6}>
          <Card>
            <Statistic
              title="Total sous-catégories"
              value={calculateTotalCategories(itDepartments)}
              valueStyle={{ color: '#fa8c16' }}
              prefix={<FolderOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* Onglets pour les différents types de départements */}
      <Tabs defaultActiveKey="enterprise" size="large">
        <TabPane
          tab={
            <span>
              <ApartmentOutlined />
              Directions d'Entreprise ({enterpriseDirections.length})
            </span>
          }
          key="enterprise"
        >
          <Card
            title="Directions d'Entreprise"
            style={{ marginBottom: 16 }}
            extra={
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => handleCreate('enterprise')}
              >
                Ajouter une direction
              </Button>
            }
          >
            <p style={{ color: '#666', marginBottom: 16 }}>
              Les directions d'entreprise regroupent tous les services de
              l'organisation.
            </p>
            {renderDepartmentList(enterpriseDirections, false, 'enterprise')}
          </Card>
        </TabPane>

        <TabPane
          tab={
            <span>
              <FolderOutlined />
              Départements Informatiques ({itDepartments.length})
            </span>
          }
          key="it"
        >
          <Card
            title="Départements Informatiques"
            style={{ marginBottom: 16 }}
            extra={
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => handleCreate('it')}
              >
                Ajouter un département
              </Button>
            }
          >
            <p style={{ color: '#666', marginBottom: 16 }}>
              Les départements informatiques gèrent les différents domaines
              techniques et leurs sous-catégories.
            </p>
            {renderDepartmentList(itDepartments, true, 'it')}
          </Card>
        </TabPane>
      </Tabs>

      {/* Modal pour création/modification */}
      <Modal
        title={getModalTitle()}
        open={modalVisible}
        onOk={handleModalOk}
        onCancel={handleModalCancel}
        okText={modalType === 'create' ? 'Créer' : 'Modifier'}
        cancelText="Annuler"
        width={600}
      >
        <Form form={form} layout="vertical" preserve={false}>
          {renderModalFields()}
        </Form>
      </Modal>
    </div>
  )
}

export default Departments
