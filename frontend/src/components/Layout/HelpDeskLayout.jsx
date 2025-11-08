import React from 'react'
import { Layout, Menu, Avatar, Dropdown, Space } from 'antd'
import {
  DashboardOutlined,
  CustomerServiceOutlined,
  UserOutlined,
  LogoutOutlined,
  ApartmentOutlined,
  FolderOutlined,
  TagsOutlined,
} from '@ant-design/icons'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

const { Header, Sider, Content } = Layout

const HelpDeskLayout = ({ children }) => {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuth()

  const getMenuItems = () => {
    const items = []

    // Tickets - accessible à tous
    items.push({
      key: '/',
      icon: <CustomerServiceOutlined />,
      label: 'Tickets',
    })

    switch (user?.role) {
      case 'UTILISATEUR_PRIVILEGIE':
        items.push({
          key: '/dashboard',
          icon: <DashboardOutlined />,
          label: 'Tableau de bord',
        })
        break

      case 'INTERVENANT':
        // Catégories et sous-catégories (lecture seule)
        items.push({
          key: '/categories',
          icon: <FolderOutlined />,
          label: 'Catégories',
        })
        items.push({
          key: '/subcategories',
          icon: <TagsOutlined />,
          label: 'Sous-catégories',
        })
        break

      case 'ADMINISTRATEUR':
        items.push({
          key: '/users',
          icon: <UserOutlined />,
          label: 'Utilisateurs',
        })
        items.push({
          key: '/departments',
          icon: <ApartmentOutlined />,
          label: 'Départements',
        })
        items.push({
          key: '/categories',
          icon: <FolderOutlined />,
          label: 'Catégories',
        })
        items.push({
          key: '/subcategories',
          icon: <TagsOutlined />,
          label: 'Sous-catégories',
        })
        break
    }

    return items
  }

  const handleMenuClick = ({ key }) => {
    navigate(key)
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: 'Mon profil',
      onClick: () => navigate('/profile'),
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Déconnexion',
      onClick: handleLogout,
    },
  ]

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider width={250} theme="dark">
        <div
          style={{
            height: 32,
            margin: 16,
            color: 'white',
            fontSize: 18,
            fontWeight: 'bold',
            textAlign: 'center',
          }}
        >
          Help Desk
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={getMenuItems()}
          onClick={handleMenuClick}
        />
      </Sider>

      <Layout>
        <Header
          style={{
            background: '#fff',
            padding: '0 24px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            boxShadow: '0 1px 4px rgba(0,21,41,.08)',
          }}
        >
          <div />
          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
            <Space style={{ cursor: 'pointer' }}>
              <Avatar icon={<UserOutlined />} />
              <span>
                {user?.prenom} {user?.nom}
              </span>
            </Space>
          </Dropdown>
        </Header>

        <Content
          style={{
            margin: '24px',
            padding: '24px',
            background: '#fff',
            borderRadius: '8px',
          }}
        >
          {children}
        </Content>
      </Layout>
    </Layout>
  )
}

export default HelpDeskLayout
