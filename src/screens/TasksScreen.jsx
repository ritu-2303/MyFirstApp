import React, { useEffect, useState } from 'react';

import {
  View, Text, TextInput, Pressable, StyleSheet,
  Alert, ScrollView, ActivityIndicator,
} from 'react-native';

import {
  getFirestore, collection, addDoc,
  onSnapshot, doc, updateDoc, deleteDoc, serverTimestamp, query, orderBy,
} from '@react-native-firebase/firestore';

import { SafeAreaView } from 'react-native-safe-area-context';
import { reportError } from '../utils/reportError';

const TasksScreen = ({ user }) => {
  const [taskTitle, setTaskTitle] = useState('');
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingTask, setEditingTask] = useState(null);
  
  const getTasksCollection = () => {
  const db = getFirestore();

  return collection(
    db,
    'users',
    user.uid,
    'tasks',
  );
  };
  // 1. Fetch tasks from Firestore
  useEffect(() => {
    if (!user?.uid) {
      setLoading(false);
      return;
    }

    const tasksQuery = query(
      getTasksCollection(),
      orderBy('createdAt', 'desc'),
    );

    const unsubscribe = onSnapshot(
      tasksQuery,
      (snapshot) => {
        const taskList = snapshot.docs.map(document => ({
          ...document.data(),
          id: document.id,
        }));

        setTasks(taskList);
        setLoading(false);
      },
      error => {
        reportError(error, 'task_fetch');
        console.log('Fetch Tasks Error:', error);
        setLoading(false);

        Alert.alert(
          'Error',
          'Unable to fetch tasks from Firestore.',
        );
      },
    );

    return unsubscribe;
  }, [user?.uid]);

  // 2. Add new task
  const handleAddTask = async () => {
    const trimmedTitle = taskTitle.trim();

    if (!trimmedTitle) {
      Alert.alert('Validation', 'Please enter a task title.');
      return;
    }

    if (!user?.uid) {
      Alert.alert('Error', 'User is not logged in.');
      return;
    }

    try {

      await addDoc(getTasksCollection(), {
        title: trimmedTitle,
        status: 'Pending',
        createdAt: serverTimestamp(),
      });

      setTaskTitle('');
      Alert.alert('Success', 'Task added successfully.');
    } catch (error) {
      reportError(error, 'task_add');
      console.log('Add Task Error:', error);
      Alert.alert('Error', 'Unable to add task.');
    }
  };

  // 3. Edit task title
  const handleEditTask = async () => {
    const trimmedTitle = taskTitle.trim();

    if (!trimmedTitle) {
      Alert.alert('Validation', 'Task title cannot be empty.');
      return;
    }

    if (!user?.uid || !editingTask) {
      return;
    }

    try {
      const taskReference = doc(
        getTasksCollection(),
        editingTask.id,
      );

      await updateDoc(taskReference, {
        title: trimmedTitle,
      });

      setTaskTitle('');
      setEditingTask(null);

      Alert.alert('Success', 'Task updated successfully.');
    } catch (error) {
      reportError(error, 'task_edit');
      console.log('Edit Task Error:', error);
      Alert.alert('Error', 'Unable to edit task.');
    }
  };

  // 4. Update task status
  const handleUpdateStatus = async task => {
    if (!user?.uid) {
      return;
    }

    try {

      const taskReference = doc(
        getTasksCollection(),
        task.id,
      );

      const newStatus =
        task.status === 'Completed' ? 'Pending' : 'Completed';

      await updateDoc(taskReference, {
        status: newStatus,
      });
    } catch (error) {
      reportError(error, 'task_status');
      console.log('Update Status Error:', error);
      Alert.alert('Error', 'Unable to update task status.');
    }
  };

  // 5. Delete task
  const handleDeleteTask = taskId => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const taskReference = doc(
                getTasksCollection(),
                taskId,
              );

              await deleteDoc(taskReference);

              if (editingTask?.id === taskId) {
                setEditingTask(null);
                setTaskTitle('');
              }
            } catch (error) {
              reportError(error, 'task_delete');
              console.log('Delete Task Error:', error);
              Alert.alert('Error', 'Unable to delete task.');
            }
          },
        },
      ],
    );
  };

  // 6. Cancel editing
  const handleCancelEdit = () => {
    setEditingTask(null);
    setTaskTitle('');
  };

  return (
    <SafeAreaView edges={['top']}>
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>My Tasks</Text>

      <Text style={styles.subtitle}>
        Manage your daily tasks here.
      </Text>

      <View style={styles.addTaskCard}>
        <Text style={styles.heading}>
          {editingTask ? 'Edit Task' : 'Add New Task'}
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Enter task title"
          placeholderTextColor="#94A3B8"
          value={taskTitle}
          onChangeText={setTaskTitle}
        />

        <Pressable
          style={styles.addButton}
          onPress={editingTask ? handleEditTask : handleAddTask}
        >
          <Text style={styles.buttonText}>
            {editingTask ? 'Update Task' : '+ Add Task'}
          </Text>
        </Pressable>

        {editingTask && (
          <Pressable
            style={styles.cancelButton}
            onPress={handleCancelEdit}
          >
            <Text style={styles.cancelText}>Cancel Editing</Text>
          </Pressable>
        )}
      </View>

      {/* Task List Section */}
      <View style={styles.taskSection}>
        <Text style={styles.heading}>My Task List</Text>

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#2563EB"
          />
        ) : tasks.length === 0 ? (
          <Text style={styles.emptyText}>
            No tasks available. Add your first task!
          </Text>
        ) : (
          tasks.map(task => (
            <View key={task.id} style={styles.taskCard}>
              <View style={styles.taskInfo}>
                <Text style={styles.taskTitle}>
                  {task.title}
                </Text>

                <Text
                  style={[
                    styles.status,
                    task.status === 'Completed'
                      ? styles.completedStatus
                      : styles.pendingStatus,
                  ]}
                >
                  {task.status}
                </Text>
              </View>

              <View style={styles.actions}>
                <Pressable
                  style={styles.editButton}
                  onPress={() => {
                    setEditingTask(task);
                    setTaskTitle(task.title);
                  }}
                >
                  <Text style={styles.buttonText}>Edit</Text>
                </Pressable>

                <Pressable
                  style={styles.updateButton}
                  onPress={() => handleUpdateStatus(task)}
                >
                  <Text style={styles.buttonText}>
                    {task.status === 'Completed'
                      ? 'Mark Pending'
                      : 'Complete'}
                  </Text>
                </Pressable>

                <Pressable
                  style={styles.deleteButton}
                  onPress={() => handleDeleteTask(task.id)}
                >
                  <Text style={styles.buttonText}>Delete</Text>
                </Pressable>
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: '#F8FAFC',
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1E293B',
    marginTop: 15,
  },

  subtitle: {
    fontSize: 15,
    color: '#64748B',
    marginTop: 6,
    marginBottom: 22,
  },

  addTaskCard: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 14,
    elevation: 3,
    marginBottom: 25,
  },

  heading: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 15,
  },

  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 9,
    padding: 13,
    fontSize: 16,
    color: '#1E293B',
    marginBottom: 15,
  },

  addButton: {
    backgroundColor: '#2563EB',
    padding: 14,
    borderRadius: 9,
    alignItems: 'center',
  },

  cancelButton: {
    marginTop: 10,
    padding: 12,
    alignItems: 'center',
  },

  cancelText: {
    color: '#64748B',
    fontWeight: '600',
  },

  taskSection: {
    marginBottom: 20,
  },

  taskCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 13,
    elevation: 2,
  },

  taskInfo: {
    marginBottom: 15,
  },

  taskTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 8,
  },

  status: {
    fontSize: 13,
    fontWeight: 'bold',
  },

  completedStatus: {
    color: '#16A34A',
  },

  pendingStatus: {
    color: '#D97706',
  },

  actions: {
    flexDirection: 'row',
    gap: 8,
  },

  editButton: {
    flex: 1,
    backgroundColor: '#64748B',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },

  updateButton: {
    flex: 1,
    backgroundColor: '#2563EB',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },

  deleteButton: {
    flex: 1,
    backgroundColor: '#DC2626',
    padding: 10,
    borderRadius: 8,
    alignItems: 'center',
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },

  emptyText: {
    color: '#64748B',
    fontSize: 15,
    textAlign: 'center',
    marginTop: 15,
  },
});

export default TasksScreen;








