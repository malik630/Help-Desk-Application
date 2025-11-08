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
  Button,
  Modal,
  Form,
  Input,
  Popconfirm,
  Space,
  Tooltip,
  Typography,
  Divider,
  Descriptions,
  Badge,
} from 'antd'
import {
  FolderOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  TagsOutlined,
  FileTextOutlined,
} from '@ant-design/icons'
import { useAuth } from '../../contexts/AuthContext'
import api from '../../api/axios'

const { TextArea } = Input
const { Title, Text } = Typography

const Categories = () => {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalVisible, setModalVisible] = useState(false)
  const [detailModalVisible, setDetailModalVisible] = useState(false)
  const [modalType, setModalType] = useState('') // 'create' | 'edit'
  const [currentRecord, setCurrentRecord] = useState(null)
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [form] = Form.useForm()

  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMINISTRATEUR'

  useEffect(() => {
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    try {
      setLoading(true)
      const response = await api.get('/categories')
      setCategories(response.data.categories || [])
    } catch (error) {
      message.error('Erreur lors du chargement des catégories')
      console.error('Fetch categories error:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchCategoryDetails = async (categoryId) => {
    try {
      const response = await api.get(`/categories/${categoryId}/sub-categories`)
      const categoryData = categories.find((cat) => cat.id === categoryId)
      setSelectedCategory({
        ...categoryData,
        sousCategories: response.data.sousCategories || [],
      })
      setDetailModalVisible(true)
    } catch (error) {
      message.error('Erreur lors du chargement des détails')
      console.error('Fetch category details error:', error)
    }
  }

  const handleCreate = () => {
    setModalType('create')
    setCurrentRecord(null)
    form.resetFields()
    setModalVisible(true)
  }

  const handleEdit = (record) => {
    setModalType('edit')
    setCurrentRecord(record)
    form.setFieldsValue({
      nomCategorie: record.nomCategorie,
      description: record.description,
    })
    setModalVisible(true)
  }

  const handleDelete = async (record) => {
    try {
      await api.delete(`/categories/${record.id}`)
      message.success('Catégorie supprimée avec succès')
      fetchCategories()
    } catch (error) {
      const errorMsg =
        error.response?.data?.message || 'Erreur lors de la suppression'
      message.error(errorMsg)
    }
  }

  const handleModalOk = async () => {
    try {
      const values = await form.validateFields()

      if (modalType === 'create') {
        await api.post('/categories', values)
        message.success('Catégorie créée avec succès')
      } else {
        await api.put(`/categories/${currentRecord.id}`, values)
        message.success('Catégorie modifiée avec succès')
      }

      setModalVisible(false)
      form.resetFields()
      fetchCategories()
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

  const calculateTotalSubCategories = () => {
    return categories.reduce(
      (total, cat) => total + (cat.sousCategories?.length || 0),
      0,
    )
  }

  const calculateTotalTickets = () => {
    return categories.reduce(
      (total, cat) => total + (cat._count?.tickets || 0),
      0,
    )
  }

  const renderCategoryList = (categories) => (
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
      dataSource={categories}
      renderItem={(item) => (
        <List.Item style={{ display: 'flex' }}>
          <Card
            size="small"
            style={{
              height: '280px',
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
            }}
            bodyStyle={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              padding: '12px',
            }}
            actions={[
              <Tooltip title="Voir détails">
                <Button
                  type="text"
                  icon={<EyeOutlined />}
                  onClick={() => fetchCategoryDetails(item.id)}
                />
              </Tooltip>,
              ...(isAdmin
                ? [
                    <Tooltip title="Modifier">
                      <Button
                        type="text"
                        icon={<EditOutlined />}
                        onClick={() => handleEdit(item)}
                      />
                    </Tooltip>,
                    <Popconfirm
                      title="Êtes-vous sûr de vouloir supprimer cette catégorie ?"
                      description="Toutes les sous-catégories liées seront également supprimées."
                      onConfirm={() => handleDelete(item)}
                      okText="Oui"
                      cancelText="Non"
                      okType="danger"
                    >
                      <Tooltip title="Supprimer">
                        <Button type="text" danger icon={<DeleteOutlined />} />
                      </Tooltip>
                    </Popconfirm>,
                  ]
                : []),
            ]}
          >
            {/* Header */}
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
                <FolderOutlined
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
                  {item.nomCategorie}
                </div>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                <Tag color="green" size="small">
                  {item.sousCategories?.length || 0} sous-catégories
                </Tag>
                <Tag color="blue" size="small">
                  {item._count?.tickets || 0} tickets
                </Tag>
              </div>
            </div>

            {/* Contenu */}
            <div style={{ minHeight: 60 }}>
              {item.description && (
                <div style={{ marginBottom: 8 }}>
                  <FileTextOutlined style={{ marginRight: 4, color: '#666' }} />
                  <Text
                    type="secondary"
                    style={{
                      fontSize: '12px',
                      display: 'block',
                      marginTop: 4,
                      lineHeight: '1.4',
                      wordWrap: 'break-word',
                    }}
                  >
                    {item.description.length > 100
                      ? `${item.description.substring(0, 100)}...`
                      : item.description}
                  </Text>
                </div>
              )}

              <div style={{ fontSize: '11px', color: '#999', marginTop: 8 }}>
                Créée le{' '}
                {new Date(item.dateCreation).toLocaleDateString('fr-FR')}
              </div>
            </div>
          </Card>
        </List.Item>
      )}
    />
  )

  return (
    <div>
      <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
        <Col>
          <Title level={2} style={{ margin: 0 }}>
            Gestion des Catégories
          </Title>
          <Text type="secondary">
            {isAdmin
              ? 'Mode: Administration complète'
              : 'Mode: Consultation seulement'}
          </Text>
        </Col>
        {isAdmin && (
          <Col>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleCreate}
            >
              Nouvelle catégorie
            </Button>
          </Col>
        )}
      </Row>

      {/* Statistiques globales */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8} md={6}>
          <Card>
            <Statistic
              title="Total catégories"
              value={categories.length}
              valueStyle={{ color: '#1890ff' }}
              prefix={<FolderOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8} md={6}>
          <Card>
            <Statistic
              title="Total sous-catégories"
              value={calculateTotalSubCategories()}
              valueStyle={{ color: '#52c41a' }}
              prefix={<TagsOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8} md={6}>
          <Card>
            <Statistic
              title="Total tickets liés"
              value={calculateTotalTickets()}
              valueStyle={{ color: '#722ed1' }}
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* Liste des catégories */}
      <Card
        title={
          <Space>
            <FolderOutlined />
            <span>Liste des Catégories ({categories.length})</span>
          </Space>
        }
      >
        {categories.length > 0 ? (
          renderCategoryList(categories)
        ) : (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <FolderOutlined
              style={{
                fontSize: '48px',
                color: '#d9d9d9',
                marginBottom: '16px',
              }}
            />
            <Title level={4} type="secondary">
              Aucune catégorie
            </Title>
            <Text type="secondary">
              {isAdmin
                ? 'Commencez par créer votre première catégorie.'
                : "Aucune catégorie n'a été créée pour le moment."}
            </Text>
          </div>
        )}
      </Card>

      {/* Modal Créer/Modifier Catégorie */}
      {isAdmin && (
        <Modal
          title={
            modalType === 'create'
              ? 'Créer une catégorie'
              : 'Modifier la catégorie'
          }
          open={modalVisible}
          onOk={handleModalOk}
          onCancel={handleModalCancel}
          okText={modalType === 'create' ? 'Créer' : 'Modifier'}
          cancelText="Annuler"
          width={600}
        >
          <Form form={form} layout="vertical" preserve={false}>
            <Form.Item
              name="nomCategorie"
              label="Nom de la catégorie"
              rules={[
                {
                  required: true,
                  message: 'Veuillez saisir le nom de la catégorie',
                },
              ]}
            >
              <Input placeholder="Ex: Problèmes matériel" />
            </Form.Item>

            <Form.Item name="description" label="Description">
              <TextArea
                rows={3}
                placeholder="Description de la catégorie de problèmes"
              />
            </Form.Item>
          </Form>
        </Modal>
      )}

      {/* Modal Détails Catégorie */}
      <Modal
        title={
          <Space>
            <FolderOutlined />
            <span>Détails de la catégorie</span>
          </Space>
        }
        open={detailModalVisible}
        onCancel={() => {
          setDetailModalVisible(false)
          setSelectedCategory(null)
        }}
        footer={null}
        width={800}
      >
        {selectedCategory && (
          <div>
            <Descriptions bordered size="small" column={2}>
              <Descriptions.Item label="Nom" span={1}>
                <Badge
                  status="processing"
                  text={selectedCategory.nomCategorie}
                />
              </Descriptions.Item>
              <Descriptions.Item label="Date création" span={1}>
                {new Date(selectedCategory.dateCreation).toLocaleString(
                  'fr-FR',
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Sous-catégories" span={1}>
                <Tag color="green">
                  {selectedCategory.sousCategories?.length || 0}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Tickets liés" span={1}>
                <Tag color="blue">{selectedCategory._count?.tickets || 0}</Tag>
              </Descriptions.Item>
            </Descriptions>

            {selectedCategory.description && (
              <>
                <Divider />
                <Title level={5}>Description</Title>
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
                  <Text>{selectedCategory.description}</Text>
                </div>
              </>
            )}

            <Divider />
            <Title level={5}>
              Sous-catégories ({selectedCategory.sousCategories?.length || 0})
            </Title>

            {selectedCategory.sousCategories &&
            selectedCategory.sousCategories.length > 0 ? (
              <List
                size="small"
                bordered
                dataSource={selectedCategory.sousCategories}
                renderItem={(item) => (
                  <List.Item
                    actions={[
                      <Tag color="blue">
                        {item.departementInformatique?.nomDepartement}
                      </Tag>,
                    ]}
                  >
                    <List.Item.Meta
                      avatar={<TagsOutlined />}
                      title={item.nomSousCategorie}
                      description={
                        <div>
                          {item.description && (
                            <Text
                              type="secondary"
                              style={{ fontSize: '12px', display: 'block' }}
                            >
                              {item.description}
                            </Text>
                          )}
                          {item.solutionType && (
                            <Text
                              style={{
                                fontSize: '11px',
                                color: '#52c41a',
                                display: 'block',
                                marginTop: 4,
                              }}
                            >
                              Solution type: {item.solutionType}
                            </Text>
                          )}
                        </div>
                      }
                    />
                  </List.Item>
                )}
              />
            ) : (
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <TagsOutlined
                  style={{
                    fontSize: '32px',
                    color: '#d9d9d9',
                    marginBottom: '8px',
                  }}
                />
                <Text type="secondary">
                  Aucune sous-catégorie dans cette catégorie
                </Text>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}

export default Categories
