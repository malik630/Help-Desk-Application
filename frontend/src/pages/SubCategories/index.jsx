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
  Select,
  Popconfirm,
  Space,
  Tooltip,
  Typography,
  Divider,
  Descriptions,
  Badge,
  Alert,
  Tabs,
} from 'antd'
import {
  TagsOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  FolderOutlined,
  ApartmentOutlined,
  FileTextOutlined,
  BulbOutlined,
} from '@ant-design/icons'
import { useAuth } from '../../contexts/AuthContext'
import api from '../../api/axios'

const { TextArea } = Input
const { Option } = Select
const { Title, Text } = Typography
const { TabPane } = Tabs

const SubCategories = () => {
  const [subCategories, setSubCategories] = useState([])
  const [categories, setCategories] = useState([])
  const [itDepartments, setItDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalVisible, setModalVisible] = useState(false)
  const [solutionModalVisible, setSolutionModalVisible] = useState(false)
  const [detailModalVisible, setDetailModalVisible] = useState(false)
  const [modalType, setModalType] = useState('') // 'create' | 'edit'
  const [currentRecord, setCurrentRecord] = useState(null)
  const [selectedSubCategory, setSelectedSubCategory] = useState(null)
  const [form] = Form.useForm()
  const [solutionForm] = Form.useForm()

  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMINISTRATEUR'

  useEffect(() => {
    fetchInitialData()
  }, [])

  const fetchInitialData = async () => {
    try {
      setLoading(true)
      const [categoriesRes, departmentsRes] = await Promise.all([
        api.get('/categories'),
        api.get('/departments/it'),
      ])

      const categoriesData = categoriesRes.data.categories || []
      setCategories(categoriesData)
      setItDepartments(departmentsRes.data.departments || [])

      // Récupérer toutes les sous-catégories avec leurs informations complètes
      const allSubCategoriesPromises = categoriesData.map(async (category) => {
        try {
          const response = await api.get(
            `/categories/${category.id}/sub-categories`,
          )
          return (
            response.data.sousCategories?.map((sub) => ({
              ...sub,
              categoryName: category.nomCategorie,
            })) || []
          )
        } catch (error) {
          console.error(
            `Erreur lors de la récupération des sous-catégories pour la catégorie ${category.id}:`,
            error,
          )
          return []
        }
      })

      const allSubCategoriesArrays = await Promise.all(allSubCategoriesPromises)
      const allSubCategories = allSubCategoriesArrays.flat()

      setSubCategories(allSubCategories)
    } catch (error) {
      message.error('Erreur lors du chargement des données')
      console.error('Fetch initial data error:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchSubCategoryDetails = async (subCategoryId) => {
    try {
      // Trouver la sous-catégorie dans notre state local
      const subCat = subCategories.find((sc) => sc.id === subCategoryId)
      if (subCat) {
        setSelectedSubCategory(subCat)
        setDetailModalVisible(true)
      }
    } catch (error) {
      message.error('Erreur lors du chargement des détails')
      console.error('Fetch subcategory details error:', error)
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
      nomSousCategorie: record.nomSousCategorie,
      description: record.description,
      solutionType: record.solutionType,
      idCategorie: record.idCategorie,
      idDeptInformatique: record.idDeptInformatique,
    })
    setModalVisible(true)
  }

  const handleEditSolution = (record) => {
    setCurrentRecord(record)
    solutionForm.setFieldsValue({
      solutionType: record.solutionType,
    })
    setSolutionModalVisible(true)
  }

  const handleDelete = async (record) => {
    try {
      await api.delete(`/categories/sub-categories/${record.id}`)
      message.success('Sous-catégorie supprimée avec succès')
      fetchInitialData()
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
        await api.post('/categories/sub-categories', values)
        message.success('Sous-catégorie créée avec succès')
      } else {
        await api.put(`/categories/sub-categories/${currentRecord.id}`, values)
        message.success('Sous-catégorie modifiée avec succès')
      }

      setModalVisible(false)
      form.resetFields()
      fetchInitialData()
    } catch (error) {
      if (error.response?.data?.message) {
        message.error(error.response.data.message)
      } else {
        message.error("Erreur lors de l'opération")
      }
    }
  }

  const handleSolutionModalOk = async () => {
    try {
      const values = await solutionForm.validateFields()

      await api.put(
        `/categories/sub-categories/${currentRecord.id}/solutions`,
        values,
      )
      message.success('Solution mise à jour avec succès')

      setSolutionModalVisible(false)
      solutionForm.resetFields()
      fetchInitialData()
    } catch (error) {
      if (error.response?.data?.message) {
        message.error(error.response.data.message)
      } else {
        message.error('Erreur lors de la mise à jour')
      }
    }
  }

  const handleModalCancel = () => {
    setModalVisible(false)
    form.resetFields()
    setCurrentRecord(null)
  }

  const handleSolutionModalCancel = () => {
    setSolutionModalVisible(false)
    solutionForm.resetFields()
    setCurrentRecord(null)
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Spin size="large" />
      </div>
    )
  }

  const calculateTotalTickets = () => {
    return subCategories.reduce(
      (total, sub) => total + (sub._count?.tickets || 0),
      0,
    )
  }

  const getDepartmentName = (deptId) => {
    const dept = itDepartments.find((d) => d.id === deptId)
    return dept ? dept.nomDepartement : 'Non défini'
  }

  const renderSubCategoryList = (subCategories) => (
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
      dataSource={subCategories}
      renderItem={(item) => (
        <List.Item style={{ display: 'flex' }}>
          <Card
            size="small"
            style={{
              height: '320px',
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
                  onClick={() => fetchSubCategoryDetails(item.id)}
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
                    <Tooltip title="Modifier solution">
                      <Button
                        type="text"
                        icon={<BulbOutlined />}
                        onClick={() => handleEditSolution(item)}
                      />
                    </Tooltip>,
                    <Popconfirm
                      title="Êtes-vous sûr de vouloir supprimer cette sous-catégorie ?"
                      description="Cette action est irréversible."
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
                <TagsOutlined
                  style={{
                    marginTop: 2,
                    color: '#52c41a',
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
                  {item.nomSousCategorie}
                </div>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                }}
              >
                <Tag color="blue" size="small">
                  {item._count?.tickets || 0} tickets
                </Tag>
              </div>
            </div>

            {/* Contenu */}
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                paddingBottom: '8px',
              }}
            >
              <div style={{ marginBottom: 8 }}>
                <FolderOutlined style={{ marginRight: 4, color: '#666' }} />
                <Text style={{ fontSize: '12px', color: '#666' }}>
                  {item.categoryName}
                </Text>
              </div>

              <div style={{ marginBottom: 8 }}>
                <ApartmentOutlined style={{ marginRight: 4, color: '#666' }} />
                <Text style={{ fontSize: '12px', color: '#666' }}>
                  {getDepartmentName(item.idDeptInformatique)}
                </Text>
              </div>

              {item.description && (
                <div
                  style={{
                    marginBottom: 8,
                    flex: 1,
                    overflow: 'hidden',
                  }}
                >
                  <Text
                    type="secondary"
                    style={{
                      fontSize: '11px',
                      display: 'block',
                      lineHeight: '1.4',
                      wordWrap: 'break-word',
                      maxHeight: '60px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {item.description.length > 120
                      ? `${item.description.substring(0, 120)}...`
                      : item.description}
                  </Text>
                </div>
              )}

              {item.solutionType && (
                <div style={{ marginBottom: 8 }}>
                  <BulbOutlined style={{ marginRight: 4, color: '#faad14' }} />
                  <Text style={{ fontSize: '11px', color: '#52c41a' }}>
                    Solution disponible
                  </Text>
                </div>
              )}

              <div
                style={{
                  fontSize: '11px',
                  color: '#999',
                  marginTop: 'auto',
                }}
              >
                Créée le{' '}
                {new Date(item.dateCreation).toLocaleDateString('fr-FR')}
              </div>
            </div>
          </Card>
        </List.Item>
      )}
    />
  )

  // Grouper les sous-catégories par catégorie pour les onglets
  const subCategoriesByCategory = categories.reduce((acc, category) => {
    const categorySubCategories = subCategories.filter(
      (sub) => sub.idCategorie === category.id,
    )
    if (categorySubCategories.length > 0) {
      acc[category.id] = {
        category,
        subCategories: categorySubCategories,
      }
    }
    return acc
  }, {})

  return (
    <div>
      <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
        <Col>
          <Title level={2} style={{ margin: 0 }}>
            Gestion des Sous-catégories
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
              Nouvelle sous-catégorie
            </Button>
          </Col>
        )}
      </Row>

      {/* Statistiques globales */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8} md={6}>
          <Card>
            <Statistic
              title="Total sous-catégories"
              value={subCategories.length}
              valueStyle={{ color: '#52c41a' }}
              prefix={<TagsOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8} md={6}>
          <Card>
            <Statistic
              title="Catégories parentes"
              value={Object.keys(subCategoriesByCategory).length}
              valueStyle={{ color: '#1890ff' }}
              prefix={<FolderOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8} md={6}>
          <Card>
            <Statistic
              title="Départements IT"
              value={itDepartments.length}
              valueStyle={{ color: '#722ed1' }}
              prefix={<ApartmentOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8} md={6}>
          <Card>
            <Statistic
              title="Total tickets liés"
              value={calculateTotalTickets()}
              valueStyle={{ color: '#fa8c16' }}
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* Onglets par catégorie */}
      <Card>
        {Object.keys(subCategoriesByCategory).length > 0 ? (
          <Tabs
            defaultActiveKey={Object.keys(subCategoriesByCategory)[0]}
            type="card"
          >
            {Object.entries(subCategoriesByCategory).map(
              ([categoryId, data]) => (
                <TabPane
                  tab={
                    <Space>
                      <FolderOutlined />
                      <span>{data.category.nomCategorie}</span>
                      <Badge count={data.subCategories.length} showZero />
                    </Space>
                  }
                  key={categoryId}
                >
                  <div style={{ marginBottom: 16 }}>
                    <Text type="secondary">
                      Sous-catégories de la catégorie "
                      {data.category.nomCategorie}"
                    </Text>
                  </div>
                  {renderSubCategoryList(data.subCategories)}
                </TabPane>
              ),
            )}

            {/* Onglet "Toutes" */}
            <TabPane
              tab={
                <Space>
                  <TagsOutlined />
                  <span>Toutes les sous-catégories</span>
                  <Badge count={subCategories.length} showZero />
                </Space>
              }
              key="all"
            >
              <div style={{ marginBottom: 16 }}>
                <Text type="secondary">
                  Vue d'ensemble de toutes les sous-catégories
                </Text>
              </div>
              {renderSubCategoryList(subCategories)}
            </TabPane>
          </Tabs>
        ) : (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <TagsOutlined
              style={{
                fontSize: '48px',
                color: '#d9d9d9',
                marginBottom: '16px',
              }}
            />
            <Title level={4} type="secondary">
              Aucune sous-catégorie
            </Title>
            <Text type="secondary">
              {isAdmin
                ? 'Commencez par créer votre première sous-catégorie.'
                : "Aucune sous-catégorie n'a été créée pour le moment."}
            </Text>
          </div>
        )}
      </Card>

      {/* Modal Créer/Modifier Sous-catégorie */}
      {isAdmin && (
        <Modal
          title={
            modalType === 'create'
              ? 'Créer une sous-catégorie'
              : 'Modifier la sous-catégorie'
          }
          open={modalVisible}
          onOk={handleModalOk}
          onCancel={handleModalCancel}
          okText={modalType === 'create' ? 'Créer' : 'Modifier'}
          cancelText="Annuler"
          width={700}
        >
          <Form form={form} layout="vertical" preserve={false}>
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="idCategorie"
                  label="Catégorie parente"
                  rules={[
                    {
                      required: true,
                      message: 'Veuillez sélectionner une catégorie',
                    },
                  ]}
                >
                  <Select
                    placeholder="Sélectionner une catégorie"
                    showSearch
                    optionFilterProp="children"
                  >
                    {categories.map((cat) => (
                      <Option key={cat.id} value={cat.id}>
                        {cat.nomCategorie}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="idDeptInformatique"
                  label="Département informatique"
                  rules={[
                    {
                      required: true,
                      message: 'Veuillez sélectionner un département',
                    },
                  ]}
                >
                  <Select
                    placeholder="Sélectionner un département"
                    showSearch
                    optionFilterProp="children"
                  >
                    {itDepartments.map((dept) => (
                      <Option key={dept.id} value={dept.id}>
                        {dept.nomDepartement}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>
            </Row>

            <Form.Item
              name="nomSousCategorie"
              label="Nom de la sous-catégorie"
              rules={[
                {
                  required: true,
                  message: 'Veuillez saisir le nom de la sous-catégorie',
                },
              ]}
            >
              <Input placeholder="Ex: Panne ordinateur portable" />
            </Form.Item>

            <Form.Item name="description" label="Description">
              <TextArea
                rows={3}
                placeholder="Description détaillée du type de problème"
              />
            </Form.Item>

            <Form.Item name="solutionType" label="Type de solution">
              <TextArea
                rows={3}
                placeholder="Description du type de solution généralement appliquée pour ce problème"
              />
            </Form.Item>
          </Form>
        </Modal>
      )}

      {/* Modal Modifier Solution */}
      {isAdmin && (
        <Modal
          title="Modifier le type de solution"
          open={solutionModalVisible}
          onOk={handleSolutionModalOk}
          onCancel={handleSolutionModalCancel}
          okText="Mettre à jour"
          cancelText="Annuler"
          width={600}
        >
          <Alert
            message={`Sous-catégorie: ${currentRecord?.nomSousCategorie}`}
            type="info"
            style={{ marginBottom: 16 }}
          />
          <Form form={solutionForm} layout="vertical" preserve={false}>
            <Form.Item
              name="solutionType"
              label="Type de solution"
              rules={[
                {
                  required: true,
                  message: 'Veuillez saisir le type de solution',
                },
              ]}
            >
              <TextArea
                rows={4}
                placeholder="Description du type de solution généralement appliquée pour ce problème"
              />
            </Form.Item>
          </Form>
        </Modal>
      )}

      {/* Modal Détails Sous-catégorie */}
      <Modal
        title={
          <Space>
            <TagsOutlined />
            <span>Détails de la sous-catégorie</span>
          </Space>
        }
        open={detailModalVisible}
        onCancel={() => {
          setDetailModalVisible(false)
          setSelectedSubCategory(null)
        }}
        footer={null}
        width={800}
      >
        {selectedSubCategory && (
          <div>
            <Descriptions bordered size="small" column={2}>
              <Descriptions.Item label="Nom" span={1}>
                <Badge
                  status="processing"
                  text={selectedSubCategory.nomSousCategorie}
                />
              </Descriptions.Item>
              <Descriptions.Item label="Date création" span={1}>
                {new Date(selectedSubCategory.dateCreation).toLocaleString(
                  'fr-FR',
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Catégorie parente" span={1}>
                <Tag color="blue">{selectedSubCategory.categoryName}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Département IT" span={1}>
                <Tag color="green">
                  {getDepartmentName(selectedSubCategory.idDeptInformatique)}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Tickets liés" span={1}>
                <Tag color="orange">
                  {selectedSubCategory._count?.tickets || 0}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Approuvée" span={1}>
                <Tag
                  color={
                    selectedSubCategory.approuveParUtilisateurPrivilegie
                      ? 'green'
                      : 'orange'
                  }
                >
                  {selectedSubCategory.approuveParUtilisateurPrivilegie
                    ? 'Oui'
                    : 'En attente'}
                </Tag>
              </Descriptions.Item>
            </Descriptions>

            {selectedSubCategory.description && (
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
                  <Text>{selectedSubCategory.description}</Text>
                </div>
              </>
            )}

            {selectedSubCategory.solutionType && (
              <>
                <Divider />
                <Title level={5}>
                  <BulbOutlined style={{ color: '#faad14', marginRight: 8 }} />
                  Type de solution
                </Title>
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
                  <Text>{selectedSubCategory.solutionType}</Text>
                </div>
              </>
            )}

            {selectedSubCategory.departementInformatique && (
              <>
                <Divider />
                <Title level={5}>Département informatique responsable</Title>
                <Card size="small">
                  <Descriptions size="small" column={1}>
                    <Descriptions.Item label="Nom">
                      {
                        selectedSubCategory.departementInformatique
                          .nomDepartement
                      }
                    </Descriptions.Item>
                    {selectedSubCategory.departementInformatique
                      .description && (
                      <Descriptions.Item label="Description">
                        {
                          selectedSubCategory.departementInformatique
                            .description
                        }
                      </Descriptions.Item>
                    )}
                    {selectedSubCategory.departementInformatique.specialite && (
                      <Descriptions.Item label="Spécialité">
                        {selectedSubCategory.departementInformatique.specialite}
                      </Descriptions.Item>
                    )}
                  </Descriptions>
                </Card>
              </>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}

export default SubCategories
